
import pandas as pd
from pathlib import Path

# ==========================================
# 1. PROJECT PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    BASE_DIR
    / "Dataset"
    / "processed"
    / "daily_sales_ml.csv"
)

OUTPUT_FILE = (
    BASE_DIR
    / "Dataset"
    / "processed"
    / "daily_sales_features.csv"
)

# ==========================================
# 2. LOAD DAILY SALES DATA
# ==========================================

print("\n========== FEATURE ENGINEERING ==========")

df = pd.read_csv(
    INPUT_FILE,
    parse_dates=["date"]
)

df = df.sort_values("date").set_index("date")

print("Original shape:", df.shape)

# ==========================================
# 3. CALENDAR FEATURES
# ==========================================

df["day_of_week"] = df.index.day_of_week
df["day_of_month"] = df.index.day
df["month"] = df.index.month
df["quarter"] = df.index.quarter
df["day_of_year"] = df.index.day_of_year


df["is_weekend"] = (
    df["day_of_week"].isin([5, 6]).astype(int)
)

# ==========================================
# 4. LAG FEATURES
# ==========================================

# Historical values from previous days.

for column in ["revenue", "transactions", "units_sold"]:

    for lag in [1, 7, 14, 28]:

        df[f"{column}_lag_{lag}"] = (
            df[column].shift(lag)
        )

# ==========================================
# 5. ROLLING AVERAGE FEATURES
# ==========================================

# Shift by one day to prevent current-day
# information from leaking into the features.

for window in [7, 14, 30]:

    df[f"revenue_rolling_mean_{window}"] = (
        df["revenue"]
        .shift(1)
        .rolling(window=window)
        .mean()
    )

    df[f"revenue_rolling_std_{window}"] = (
        df["revenue"]
        .shift(1)
        .rolling(window=window)
        .std()
    )

# ==========================================
# 6. REMOVE ROWS WITHOUT HISTORICAL DATA
# ==========================================

df = df.dropna()

# ==========================================
# 7. VALIDATE FEATURES
# ==========================================

print("\n========== FEATURE VALIDATION ==========")

print("Missing values:")
print(df.isnull().sum().sum())

print("\nNumber of features:", len(df.columns))

print("\nFeature columns:")
print(df.columns.tolist())

print("\nFinal shape:", df.shape)

# ==========================================
# 8. SAVE FEATURE DATASET
# ==========================================

df.to_csv(OUTPUT_FILE)

print("\n========== FEATURE ENGINEERING COMPLETED ==========")

print("Saved:", OUTPUT_FILE)

print("\nFinal dataset preview:")
print(df.head())

print("\nFeature dataset statistics:")
print(df.describe())