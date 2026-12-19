
import pandas as pd
from pathlib import Path

# ---------------------------------------
# STEP 1: PROJECT DIRECTORIES
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

REFERENCE_FILE = (
    BASE_DIR / "Dataset" / "processed"
    / "coffee_shop_sales_cleaned.csv"
)

SYNTHETIC_FILE = (
    BASE_DIR / "Dataset" / "synthetic"
    / "pakistani_cafe_sales_synthetic.csv"
)

# ---------------------------------------
# STEP 2: LOAD BOTH DATASETS
# ---------------------------------------

reference_df = pd.read_csv(REFERENCE_FILE)

synthetic_df = pd.read_csv(SYNTHETIC_FILE)

# Convert dates
reference_df["transaction_date"] = pd.to_datetime(
    reference_df["transaction_date"]
)

synthetic_df["transaction_date"] = pd.to_datetime(
    synthetic_df["transaction_date"]
)

# ---------------------------------------
# STEP 3: BASIC DATASET COMPARISON
# ---------------------------------------

print("\n========== DATASET COMPARISON ==========")

print("\nREFERENCE DATASET")
print("Dataset: New York Coffee Shop Sales")
print("Records:", len(reference_df))
print("Columns:", len(reference_df.columns))
print("Locations:", reference_df["store_location"].nunique())
print("Products:", reference_df["product_id"].nunique())
print("Categories:", reference_df["product_category"].nunique())

print(
    "Date range:",
    reference_df["transaction_date"].min(),
    "to",
    reference_df["transaction_date"].max()
)

print("\nSYNTHETIC PAKISTANI DATASET")
print("Dataset: Synthetic Pakistani Café Sales")
print("Records:", len(synthetic_df))
print("Columns:", len(synthetic_df.columns))
print("Locations:", synthetic_df["store_location"].nunique())
print("Products:", synthetic_df["product_id"].nunique())
print("Categories:", synthetic_df["product_category"].nunique())

print(
    "Date range:",
    synthetic_df["transaction_date"].min(),
    "to",
    synthetic_df["transaction_date"].max()
)

# ---------------------------------------
# STEP 4: TRANSACTION ACTIVITY
# ---------------------------------------

print("\n========== TRANSACTION ACTIVITY ==========")

print("\nReference dataset:")
print("Total units sold:", reference_df["transaction_qty"].sum())
print("Average quantity per transaction:",
      reference_df["transaction_qty"].mean())

print("\nSynthetic dataset:")
print("Total units sold:", synthetic_df["transaction_qty"].sum())
print("Average quantity per transaction:",
      synthetic_df["transaction_qty"].mean())

# ---------------------------------------
# STEP 5: CATEGORY COMPARISON
# ---------------------------------------

print("\n========== PRODUCT CATEGORIES ==========")

print("\nReference categories:")
print(reference_df["product_category"].value_counts())

print("\nSynthetic categories:")
print(synthetic_df["product_category"].value_counts())

# ---------------------------------------
# STEP 6: LOCATION COMPARISON
# ---------------------------------------

print("\n========== LOCATION DISTRIBUTION ==========")

print("\nReference locations:")
print(reference_df["store_location"].value_counts())

print("\nSynthetic locations:")
print(synthetic_df["store_location"].value_counts())

print("\n========== COMPARISON COMPLETED ==========")
