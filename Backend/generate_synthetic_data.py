
import pandas as pd
import numpy as np
from pathlib import Path

# ---------------------------------------
# STEP 1: PROJECT DIRECTORIES
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

OUTPUT_DIR = BASE_DIR / "Dataset" / "synthetic"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "pakistani_cafe_sales_synthetic.csv"

# Reproducibility: same random results every time
np.random.seed(42)

# ---------------------------------------
# STEP 2: DATASET CONFIGURATION
# ---------------------------------------

TOTAL_RECORDS = 100_000

# Simulated data period
START_DATE = "2025-01-01"
END_DATE = "2025-12-31"

# ---------------------------------------
# STEP 3: CAFÉ LOCATIONS
# ---------------------------------------

stores = {
    1: "Islamabad",
    2: "Lahore",
    3: "Karachi",
    4: "Abbottabad",
    5: "Peshawar"
}

store_ids = list(stores.keys())

# ---------------------------------------
# STEP 4: PRODUCT MENU
# ---------------------------------------

products = [
    # Product ID, Category, Type, Name, Price, Probability
    (101, "Coffee", "Espresso Based", "Cappuccino", 550, 0.12),
    (102, "Coffee", "Espresso Based", "Latte", 600, 0.13),
    (103, "Coffee", "Espresso Based", "Americano", 450, 0.08),
    (104, "Coffee", "Espresso Based", "Mocha", 650, 0.07),
    (105, "Coffee", "Cold Coffee", "Iced Latte", 650, 0.08),
    (106, "Coffee", "Cold Coffee", "Cold Coffee", 600, 0.08),

    (201, "Tea", "Traditional Tea", "Doodh Patti", 250, 0.10),
    (202, "Tea", "Traditional Tea", "Karak Chai", 200, 0.09),
    (203, "Tea", "Traditional Tea", "Green Tea", 180, 0.04),

    (301, "Bakery", "Pastry", "Chocolate Brownie", 350, 0.05),
    (302, "Bakery", "Pastry", "Croissant", 400, 0.04),
    (303, "Bakery", "Cookies", "Chocolate Cookies", 200, 0.03),

    (401, "Snacks", "Fast Food", "Chicken Sandwich", 550, 0.04),
    (402, "Snacks", "Fast Food", "French Fries", 350, 0.02),
    (403, "Snacks", "Fast Food", "Club Sandwich", 750, 0.01),
]

product_df = pd.DataFrame(
    products,
    columns=[
        "product_id",
        "product_category",
        "product_type",
        "product_detail",
        "unit_price",
        "probability"
    ]
)

# ---------------------------------------
# STEP 5: GENERATE TRANSACTION RECORDS
# ---------------------------------------

df = pd.DataFrame()

df["transaction_id"] = np.arange(1, TOTAL_RECORDS + 1)

# Random transaction dates
df["transaction_date"] = pd.to_datetime(
    np.random.choice(
        pd.date_range(START_DATE, END_DATE),
        size=TOTAL_RECORDS
    )
)

# Assign café locations
df["store_id"] = np.random.choice(
    store_ids,
    size=TOTAL_RECORDS,
    p=[0.25, 0.25, 0.20, 0.15, 0.15]
)

df["store_location"] = df["store_id"].map(stores)

# ---------------------------------------
# STEP 6: GENERATE TRANSACTION TIMES
# ---------------------------------------

# Morning and evening demand peaks
hours = np.arange(7, 23)

hour_probabilities = np.array([
    0.03, 0.05, 0.07, 0.08,
    0.09, 0.08, 0.06, 0.05,
    0.05, 0.06, 0.08, 0.10,
    0.09, 0.06, 0.03, 0.02
])

hour_probabilities = hour_probabilities / hour_probabilities.sum()

df["Hour"] = np.random.choice(
    hours,
    size=TOTAL_RECORDS,
    p=hour_probabilities
)

df["transaction_time"] = [
    f"{hour:02d}:{minute:02d}:{second:02d}"
    for hour, minute, second in zip(
        df["Hour"],
        np.random.randint(0, 60, TOTAL_RECORDS),
        np.random.randint(0, 60, TOTAL_RECORDS)
    )
]

# ---------------------------------------
# STEP 7: ASSIGN PRODUCTS
# ---------------------------------------

selected_products = product_df.sample(
    n=TOTAL_RECORDS,
    replace=True,
    weights="probability",
    random_state=42
).reset_index(drop=True)

df["product_id"] = selected_products["product_id"]
df["product_category"] = selected_products["product_category"]
df["product_type"] = selected_products["product_type"]
df["product_detail"] = selected_products["product_detail"]
df["unit_price"] = selected_products["unit_price"]

# ---------------------------------------
# STEP 8: TRANSACTION QUANTITY
# ---------------------------------------

df["transaction_qty"] = np.random.choice(
    [1, 2, 3, 4],
    size=TOTAL_RECORDS,
    p=[0.65, 0.25, 0.07, 0.03]
)

# Calculate revenue in PKR
df["Revenue"] = (
    df["transaction_qty"] * df["unit_price"]
)

# ---------------------------------------
# STEP 9: PAYMENT METHODS
# ---------------------------------------

df["payment_method"] = np.random.choice(
    ["Cash", "Card", "JazzCash", "Easypaisa"],
    size=TOTAL_RECORDS,
    p=[0.40, 0.30, 0.18, 0.12]
)

# ---------------------------------------
# STEP 10: DATE FEATURES
# ---------------------------------------

df["Month"] = df["transaction_date"].dt.month

df["Month.1"] = df["transaction_date"].dt.strftime("%b")

# Monday = 1, Sunday = 7
df["Weekday"] = df["transaction_date"].dt.day_of_week + 1

df["Weekday.1"] = df["transaction_date"].dt.strftime("%a")

# Explicitly label the dataset as synthetic
df["data_source"] = "synthetic"
df["currency"] = "PKR"

# ---------------------------------------
# STEP 11: ORGANIZE COLUMNS
# ---------------------------------------

columns = [
    "transaction_id",
    "transaction_date",
    "transaction_time",
    "transaction_qty",
    "store_id",
    "store_location",
    "product_id",
    "unit_price",
    "product_category",
    "product_type",
    "product_detail",
    "Revenue",
    "payment_method",
    "Month",
    "Month.1",
    "Weekday",
    "Weekday.1",
    "Hour",
    "data_source",
    "currency"
]

df = df[columns]

# ---------------------------------------
# STEP 12: SAVE DATASET
# ---------------------------------------

df.to_csv(OUTPUT_FILE, index=False)

print("\n========== SYNTHETIC DATASET GENERATED ==========")

print("Dataset type: Synthetic Pakistani Café Sales")
print("Total records:", len(df))
print("Total columns:", len(df.columns))
print("Currency: PKR")
print("Locations:", df["store_location"].nunique())
print("Unique products:", df["product_id"].nunique())

print("\nSaved at:")
print(OUTPUT_FILE)

print("\nFirst 5 records:")
print(df.head())

print("\nRevenue summary:")
print(df["Revenue"].describe())


# ---------------------------------------
# STEP 13: DATASET VALIDATION
# ---------------------------------------

print("\n========== SYNTHETIC DATA VALIDATION ==========")

# 1. Missing values
print("\nMissing Values:")
print(df.isnull().sum())

# 2. Duplicate complete rows
print("\nDuplicate Rows:")
print(df.duplicated().sum())

# 3. Duplicate transaction IDs
print("\nDuplicate Transaction IDs:")
print(df["transaction_id"].duplicated().sum())

# 4. Invalid quantities
print("\nInvalid Quantities:")
print((df["transaction_qty"] <= 0).sum())

# 5. Invalid unit prices
print("\nInvalid Unit Prices:")
print((df["unit_price"] <= 0).sum())

# 6. Invalid revenue
print("\nInvalid Revenue:")
print((df["Revenue"] < 0).sum())

# 7. Revenue calculation validation
calculated_revenue = (
    df["transaction_qty"] * df["unit_price"]
)

incorrect_revenue = (
    (df["Revenue"] - calculated_revenue).abs() > 0.01
).sum()

print("\nIncorrect Revenue Calculations:")
print(incorrect_revenue)

# 8. Date validation
calculated_month = df["transaction_date"].dt.month
calculated_weekday = df["transaction_date"].dt.day_of_week + 1

print("\nIncorrect Month Values:")
print((df["Month"] != calculated_month).sum())

print("\nIncorrect Weekday Values:")
print((df["Weekday"] != calculated_weekday).sum())

# 9. Time validation
calculated_hour = pd.to_datetime(
    df["transaction_time"],
    format="%H:%M:%S",
    errors="coerce"
).dt.hour

print("\nInvalid Time Values:")
print(calculated_hour.isnull().sum())

print("\nIncorrect Hour Values:")
print((df["Hour"] != calculated_hour).sum())

# 10. Payment method validation
valid_payment_methods = [
    "Cash",
    "Card",
    "JazzCash",
    "Easypaisa"
]

invalid_payments = (
    ~df["payment_method"].isin(valid_payment_methods)
).sum()

print("\nInvalid Payment Methods:")
print(invalid_payments)

print("\nPayment Method Distribution:")
print(df["payment_method"].value_counts())

# 11. Currency validation
print("\nCurrency Values:")
print(df["currency"].value_counts())

# 12. Dataset source validation
print("\nDataset Source Values:")
print(df["data_source"].value_counts())

# 13. Final dataset dimensions
print("\nFinal Dataset Shape:")
print(df.shape)

print("\n========== VALIDATION COMPLETED ==========")
