
import pandas as pd
from pathlib import Path

# ==========================================
# 1. DEFINE PROJECT PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_FILE = (
    BASE_DIR
    / "Dataset"
    / "synthetic"
    / "pakistani_cafe_sales_synthetic.csv"
)

OUTPUT_DIR = BASE_DIR / "Dataset" / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "daily_sales_ml.csv"


# ==========================================
# 2. LOAD DATASET
# ==========================================

print("\n========== ML DATA PREPROCESSING ==========")

df = pd.read_csv(DATA_FILE)

print("Original dataset shape:", df.shape)


# ==========================================
# 3. CHECK REQUIRED COLUMNS
# ==========================================

required_columns = [
    "transaction_id",
    "transaction_date",
    "transaction_qty",
    "Revenue"
]

missing_columns = [
    column for column in required_columns
    if column not in df.columns
]

if missing_columns:
    raise ValueError(
        f"Missing required columns: {missing_columns}"
    )

df = df[required_columns].copy()


# ==========================================
# 4. CONVERT DATA TYPES
# ==========================================

df["transaction_date"] = pd.to_datetime(
    df["transaction_date"],
    errors="coerce"
)

df["transaction_qty"] = pd.to_numeric(
    df["transaction_qty"],
    errors="coerce"
)

df["Revenue"] = pd.to_numeric(
    df["Revenue"],
    errors="coerce"
)


# ==========================================
# 5. DATA QUALITY CHECKS
# ==========================================

print("\n========== DATA QUALITY CHECKS ==========")

print("\nMissing values:")
print(df.isnull().sum())

print("\nDuplicate transaction IDs:")
print(df["transaction_id"].duplicated().sum())

print("\nInvalid transaction quantities:")
print((df["transaction_qty"] <= 0).sum())

print("\nInvalid revenue values:")
print((df["Revenue"] < 0).sum())


# Stop if essential data is invalid.
if df.isnull().any().any():
    raise ValueError(
        "Missing or invalid values found. "
        "Resolve them before ML preprocessing."
    )

if df["transaction_id"].duplicated().any():
    raise ValueError(
        "Duplicate transaction IDs found."
    )

if (df["transaction_qty"] <= 0).any():
    raise ValueError(
        "Transaction quantity must be positive."
    )

if (df["Revenue"] < 0).any():
    raise ValueError(
        "Negative revenue values found."
    )


# ==========================================
# 6. AGGREGATE TRANSACTIONS BY DATE
# ==========================================

print("\n========== DAILY SALES AGGREGATION ==========")

daily_sales = (
    df.groupby("transaction_date")
    .agg(
        revenue=("Revenue", "sum"),
        transactions=("transaction_id", "count"),
        units_sold=("transaction_qty", "sum")
    )
    .sort_index()
)


# ==========================================
# 7. ENSURE CONTINUOUS DATE RANGE
# ==========================================

# Include dates with zero transactions if any exist.

complete_dates = pd.date_range(
    start=daily_sales.index.min(),
    end=daily_sales.index.max(),
    freq="D"
)

daily_sales = daily_sales.reindex(
    complete_dates,
    fill_value=0
)

daily_sales.index.name = "date"


# ==========================================
# 8. CALCULATE DAILY AVERAGE TRANSACTION VALUE
# ==========================================

daily_sales["average_transaction_value"] = (
    daily_sales["revenue"]
    .div(daily_sales["transactions"])
)

daily_sales["average_transaction_value"] = (
    daily_sales["average_transaction_value"].fillna(0)
)


# ==========================================
# 9. FINAL DATASET VALIDATION
# ==========================================

print("\n========== FINAL VALIDATION ==========")

print("Daily records:", len(daily_sales))

print("\nMissing values:")
print(daily_sales.isnull().sum())

print("\nDate range:")
print(
    daily_sales.index.min(),
    "to",
    daily_sales.index.max()
)

print("\nDaily dataset preview:")
print(daily_sales.head())

print("\nDaily dataset statistics:")
print(daily_sales.describe())


# ==========================================
# 10. SAVE PREPROCESSED DATASET
# ==========================================

daily_sales.to_csv(OUTPUT_FILE)

print("\n========== PREPROCESSING COMPLETED ==========")

print("Saved file:", OUTPUT_FILE)
print("Final dataset shape:", daily_sales.shape)
