"""
Production forecasting service loader for Brewlytics FastAPI backend.

Loads the persisted Joblib OLS Linear Regression model and untouched holdout evaluation
metadata, and serves strictly separated:
1. Rolling 1-day-ahead holdout evaluation metrics & actual-vs-predicted history.
2. Recursive multi-day future revenue forecasts (using ONLY historical actuals + prior
   model predictions — never future actuals).
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

import joblib
import pandas as pd

from ml.features import build_single_day_features

BACKEND_DIR = Path(__file__).resolve().parent.parent
BASE_DIR = BACKEND_DIR.parent

MODEL_PATH = BACKEND_DIR / "models" / "linear_regression_revenue_model.joblib"
METADATA_PATH = BACKEND_DIR / "models" / "linear_regression_metadata.json"
DAILY_ML_FILE = BASE_DIR / "Dataset" / "processed" / "daily_sales_ml.csv"


class RevenueForecaster:
    """Loads persisted OLS Linear Regression model and generates leak-free forecasts."""

    def __init__(self) -> None:
        self.model = None
        self.metadata: Dict[str, Any] = {}
        self.daily_df: pd.DataFrame = pd.DataFrame()
        self.loaded: bool = False
        self.load_error: str | None = None
        self.reload()

    def reload(self) -> None:
        try:
            if not MODEL_PATH.exists() or not METADATA_PATH.exists():
                raise FileNotFoundError(
                    "Trained model or metadata not found. Run "
                    "`Backend/ml/train_validated_linear_regression.py` first."
                )

            self.model = joblib.load(MODEL_PATH)
            with open(METADATA_PATH, "r", encoding="utf-8") as f:
                self.metadata = json.load(f)

            self.daily_df = (
                pd.read_csv(DAILY_ML_FILE, parse_dates=["date"])
                .sort_values("date")
                .reset_index(drop=True)
            )
            self.loaded = True
            self.load_error = None
        except Exception as exc:
            self.loaded = False
            self.load_error = str(exc)

    def recursive_forecast(self, horizon: int = 7) -> List[Dict[str, Any]]:
        """
        Generate recursive multi-day future predictions starting the day after the last
        historical date (`2025-12-31` -> `2026-01-01` onward).
        """
        if not self.loaded or self.model is None:
            raise RuntimeError(self.load_error or "Forecast model is not loaded.")

        horizon = max(1, min(int(horizon), 30))
        feature_names: List[str] = self.metadata["features"]
        holdout_rmse: float = float(
            self.metadata["selected_model_evaluation"]["untouched_holdout_test_20pct"]["rmse"]
        )
        margin_95 = 1.96 * holdout_rmse

        history = self.daily_df["revenue"].astype(float).tolist()
        last_date = pd.to_datetime(self.daily_df["date"]).max()

        forecasts: List[Dict[str, Any]] = []
        for step in range(1, horizon + 1):
            target_date = last_date + pd.Timedelta(days=step)
            feat_dict = build_single_day_features(history, target_date, feature_names)
            X_next = pd.DataFrame([feat_dict], columns=feature_names)
            pred = float(self.model.predict(X_next)[0])
            history.append(pred)

            forecasts.append(
                {
                    "step": step,
                    "date": str(target_date.date()),
                    "day_of_week": target_date.day_name(),
                    "predicted_revenue": round(pred, 2),
                    "lower_bound_95": round(max(0.0, pred - margin_95), 2),
                    "upper_bound_95": round(pred + margin_95, 2),
                    "forecast_type": "recursive_multi_day",
                }
            )
        return forecasts

    def get_forecast_payload(self, horizon: int = 7) -> Dict[str, Any]:
        """Return complete API payload cleanly separating 1-day-ahead evaluation and multi-day forecast."""
        if not self.loaded:
            raise RuntimeError(self.load_error or "Forecast model is not loaded.")

        future_rows = self.recursive_forecast(horizon=horizon)
        eval_block = self.metadata["selected_model_evaluation"]
        holdout_rows = self.metadata["rolling_one_day_ahead_holdout"]
        last_hist_date = str(pd.to_datetime(self.daily_df["date"]).max().date())

        return {
            "currency": self.metadata.get("currency", "PKR"),
            "data_source": self.metadata.get("data_source", "synthetic"),
            "synthetic_disclaimer": self.metadata.get("synthetic_disclaimer", ""),
            "model_info": {
                "model_name": self.metadata["model_name"],
                "algorithm": self.metadata["algorithm"],
                "target": self.metadata["target"],
                "features": self.metadata["features"],
                "deployment_parameters_100pct_refit": self.metadata[
                    "deployment_model_parameters_100pct_refit"
                ],
                "eval_parameters_80pct_dev": self.metadata["eval_model_parameters_80pct_dev"],
                "split_info": self.metadata["split_info"],
                "trained_at_utc": self.metadata["trained_at_utc"],
            },
            "generalization_assessment": self.metadata["generalization_assessment"],
            "evaluation_metrics": {
                "training_80pct_dev": eval_block["dev_train_80pct"],
                "validation_5fold_expanding_cv": eval_block["expanding_window_cv_validation"],
                "test_20pct_untouched_holdout": eval_block["untouched_holdout_test_20pct"],
                "naive_previous_day_baseline_holdout": eval_block[
                    "naive_previous_day_baseline_holdout"
                ],
                "historical_mean_baseline_holdout": eval_block[
                    "historical_mean_baseline_holdout"
                ],
                "residual_diagnostics_holdout": eval_block["residual_diagnostics_holdout"],
            },
            "rolling_one_day_ahead_evaluation": {
                "method": "Rolling 1-day-ahead predictions on untouched final 20% chronological holdout",
                "record_count": len(holdout_rows),
                "records": holdout_rows,
            },
            "recursive_future_forecast": {
                "method": (
                    "Recursive multi-day forecast feeding prior predictions into lag/rolling features "
                    "(zero future actual values used)"
                ),
                "forecast_origin_date": last_hist_date,
                "horizon_days": len(future_rows),
                "next_day_predicted_revenue": future_rows[0]["predicted_revenue"],
                "forecasts": future_rows,
            },
        }
