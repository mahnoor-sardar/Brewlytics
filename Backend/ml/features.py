"""
Leak-free feature engineering utilities for Brewlytics daily revenue forecasting.

All predictors strictly use information available BEFORE the target day:
- Calendar attributes of the target date (known in advance)
- Lagged daily revenue values (shifted by >= 1 day)
- Rolling statistics of daily revenue computed strictly on shifted (t-1 and earlier) values

Same-day operational columns (revenue, transactions, units_sold, average_transaction_value)
are explicitly forbidden as model inputs.
"""

from __future__ import annotations

import math
from typing import Iterable, List, Sequence

import numpy as np
import pandas as pd

TARGET_COLUMN = "revenue"

FORBIDDEN_SAME_DAY_COLUMNS = frozenset(
    {
        "revenue",
        "transactions",
        "units_sold",
        "average_transaction_value",
    }
)


def assert_no_target_leakage(feature_names: Sequence[str]) -> None:
    """Raise ValueError if any forbidden same-day column is present in feature_names."""
    leaked = [col for col in feature_names if col in FORBIDDEN_SAME_DAY_COLUMNS]
    if leaked:
        raise ValueError(
            f"Target leakage detected! Same-day columns cannot be predictors: {leaked}"
        )


def build_daily_feature_frame(daily_df: pd.DataFrame) -> pd.DataFrame:
    """
    Build leak-free calendar, lag, and rolling features from chronological daily sales.

    Expects `daily_df` to contain columns `date` and `revenue` (sorted chronologically).
    Returns a DataFrame indexed by row integer with `date`, `revenue`, and all engineered
    prediction-time features, dropping initial warm-up rows with NaN lags/rolling stats.
    """
    df = daily_df.copy()
    df["date"] = pd.to_datetime(df["date"])
    df = df.sort_values("date").reset_index(drop=True)

    # Calendar features (known in advance for any target date)
    df["day_of_week"] = df["date"].dt.day_of_week
    df["month"] = df["date"].dt.month
    df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)

    # Cyclical calendar encodings to avoid artificial linear jumps (Sun->Mon, Dec->Jan)
    df["dow_sin"] = np.sin(2.0 * np.pi * df["day_of_week"] / 7.0)
    df["dow_cos"] = np.cos(2.0 * np.pi * df["day_of_week"] / 7.0)
    df["month_sin"] = np.sin(2.0 * np.pi * (df["month"] - 1) / 12.0)
    df["month_cos"] = np.cos(2.0 * np.pi * (df["month"] - 1) / 12.0)

    # Lagged daily revenue features (strictly t-1, t-7, t-14, t-28)
    for lag in (1, 7, 14, 28):
        df[f"revenue_lag_{lag}"] = df["revenue"].shift(lag)

    # Rolling historical revenue features (shifted by 1 day BEFORE rolling to prevent leakage)
    shifted_rev = df["revenue"].shift(1)
    for window in (7, 14, 30):
        df[f"revenue_rolling_mean_{window}"] = shifted_rev.rolling(window=window).mean()
        df[f"revenue_rolling_std_{window}"] = shifted_rev.rolling(window=window).std()

    df = df.dropna().reset_index(drop=True)
    return df


def build_single_day_features(
    history_revenues: Sequence[float],
    target_date: pd.Timestamp,
    feature_names: Iterable[str],
) -> dict[str, float]:
    """
    Compute prediction-time features for a single future `target_date` using ONLY
    chronological `history_revenues` strictly preceding `target_date` (len >= 30).

    Used for leak-free recursive multi-day forecasting where predicted values are
    appended to `history_revenues` step-by-step without ever accessing future actuals.
    """
    feature_list: List[str] = list(feature_names)
    assert_no_target_leakage(feature_list)

    if len(history_revenues) < 30:
        raise ValueError(
            f"At least 30 days of prior revenue history are required; got {len(history_revenues)}."
        )

    arr = np.asarray(history_revenues, dtype=float)
    dow = int(target_date.dayofweek)
    month = int(target_date.month)

    available = {
        "day_of_week": float(dow),
        "month": float(month),
        "is_weekend": float(1 if dow in (5, 6) else 0),
        "dow_sin": math.sin(2.0 * math.pi * dow / 7.0),
        "dow_cos": math.cos(2.0 * math.pi * dow / 7.0),
        "month_sin": math.sin(2.0 * math.pi * (month - 1) / 12.0),
        "month_cos": math.cos(2.0 * math.pi * (month - 1) / 12.0),
        "revenue_lag_1": float(arr[-1]),
        "revenue_lag_7": float(arr[-7]),
        "revenue_lag_14": float(arr[-14]),
        "revenue_lag_28": float(arr[-28]),
        "revenue_rolling_mean_7": float(np.mean(arr[-7:])),
        "revenue_rolling_mean_14": float(np.mean(arr[-14:])),
        "revenue_rolling_mean_30": float(np.mean(arr[-30:])),
        "revenue_rolling_std_7": float(np.std(arr[-7:], ddof=1)),
        "revenue_rolling_std_14": float(np.std(arr[-14:], ddof=1)),
        "revenue_rolling_std_30": float(np.std(arr[-30:], ddof=1)),
    }

    missing = [name for name in feature_list if name not in available]
    if missing:
        raise KeyError(f"Unsupported feature(s) requested: {missing}")

    return {name: available[name] for name in feature_list}
