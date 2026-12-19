
import pandas as pd
from pathlib import Path

# Define project directories
BASE_DIR = Path(__file__).resolve().parent.parent

RAW_FILE = BASE_DIR / "Dataset" / "raw" / "Coffee Shop Sales.xlsx"

PROCESSED_DIR = BASE_DIR / "Dataset" / "processed"

# Create processed folder if it doesn't exist
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

# Load the original dataset
df = pd.read_excel(
    RAW_FILE,
    sheet_name="Transactions"
)

# Display basic information
print("Original Dataset Shape:", df.shape)

print("\nColumn Names:")
print(df.columns.tolist())

print("\nData Types:")
print(df.dtypes)

print("\nFirst 5 Records:")
print(df.head())


# ---------------------------------------
# STEP 2: DATA QUALITY CHECKS
# ---------------------------------------

print("\n========== DATA QUALITY CHECKS ==========")

# 1. Check missing values
print("\nMissing Values:")
print(df.isnull().sum())

# 2. Check duplicate complete rows
print("\nDuplicate Rows:")
print(df.duplicated().sum())

# 3. Check duplicate transaction IDs
print("\nDuplicate Transaction IDs:")
print(df["transaction_id"].duplicated().sum())

# 4. Check invalid quantities
print("\nInvalid Quantities:")
print((df["transaction_qty"] <= 0).sum())

# 5. Check invalid unit prices
print("\nInvalid Unit Prices:")
print((df["unit_price"] <= 0).sum())

# 6. Check invalid revenue
print("\nInvalid Revenue:")
print((df["Revenue"] < 0).sum())

# 7. Verify revenue calculation
calculated_revenue = df["transaction_qty"] * df["unit_price"]

incorrect_revenue = (
    (df["Revenue"] - calculated_revenue).abs() > 0.01
).sum()

print("\nIncorrect Revenue Calculations:")
print(incorrect_revenue)

# 8. Check transaction time format
print("\nTransaction Time Data Type:")
print(df["transaction_time"].dtype)

print("\nSample Transaction Times:")
print(df["transaction_time"].head())



# ---------------------------------------
# STEP 3: DATA TYPE CONVERSION
# ---------------------------------------

# Convert transaction_time to datetime
df["transaction_time"] = pd.to_datetime(
    df["transaction_time"],
    format="%H:%M:%S",
    errors="coerce"
)

print("\n========== AFTER DATA TYPE CONVERSION ==========")

print("\nUpdated Data Types:")
print(df.dtypes)

print("\nInvalid Time Values:")
print(df["transaction_time"].isnull().sum())


# ---------------------------------------
# STEP 4: VALIDATE DATE AND TIME COLUMNS
# ---------------------------------------

# Recalculate values from original date and converted time
calculated_month = df["transaction_date"].dt.month
calculated_month_name = df["transaction_date"].dt.strftime("%b")

# Dataset uses Monday = 1 and Sunday = 7
calculated_weekday = df["transaction_date"].dt.day_of_week + 1
calculated_weekday_name = df["transaction_date"].dt.strftime("%a")

calculated_hour = df["transaction_time"].dt.hour

print("\n========== DATE/TIME VALIDATION ==========")

print(
    "Incorrect Month:",
    (df["Month"] != calculated_month).sum()
)

print(
    "Incorrect Month Name:",
    (df["Month.1"] != calculated_month_name).sum()
)

print(
    "Incorrect Weekday:",
    (df["Weekday"] != calculated_weekday).sum()
)

print(
    "Incorrect Weekday Name:",
    (df["Weekday.1"] != calculated_weekday_name).sum()
)

print(
    "Incorrect Hour:",
    (df["Hour"] != calculated_hour).sum()
)


# ---------------------------------------
# STEP 5: TEXT DATA INSPECTION
# ---------------------------------------

text_columns = [
    "store_location",
    "product_category",
    "product_type",
    "product_detail"
]

print("\n========== TEXT DATA INSPECTION ==========")

for column in text_columns:
    print(f"\n{column}")
    print("Unique values:", df[column].nunique())
    print("Leading/trailing spaces:",
          df[column].astype(str).str.strip().ne(
              df[column].astype(str)
          ).sum())
    print("Sample values:")
    print(df[column].unique()[:10])


# ---------------------------------------
# STEP 6: TEXT CLEANING
# ---------------------------------------

print("\n========== TEXT CLEANING ==========")

for column in text_columns:
    # Remove leading and trailing spaces
    df[column] = df[column].str.strip()

    print(f"\nColumn: {column}")
    print("Unique values after cleaning:", df[column].nunique())

# Verify remaining spaces
print("\nRemaining leading/trailing spaces:")

for column in text_columns:
    remaining_spaces = (
        df[column].str.strip() != df[column]
    ).sum()

    print(f"{column}: {remaining_spaces}")



# ---------------------------------------
# STEP 7: SAVE CLEANED DATASET
# ---------------------------------------

OUTPUT_FILE = PROCESSED_DIR / "coffee_shop_sales_cleaned.csv"

# Format transaction time for CSV export
df["transaction_time"] = df["transaction_time"].dt.strftime("%H:%M:%S")

# Save cleaned dataset
df.to_csv(OUTPUT_FILE, index=False)

print("\n========== DATASET SAVED ==========")
print("File location:", OUTPUT_FILE)
print("Final dataset shape:", df.shape)
print("Total records:", len(df))
print("Total columns:", len(df.columns))


# ---------------------------------------
# STEP 8: VERIFY EXPORTED CSV
# ---------------------------------------

verified_df = pd.read_csv(OUTPUT_FILE)

print("\n========== CSV VERIFICATION ==========")

print("Loaded CSV shape:", verified_df.shape)

print("\nFirst 5 records:")
print(verified_df.head())

print("\nMissing values in exported CSV:")
print(verified_df.isnull().sum().sum())

print("\nDuplicate rows in exported CSV:")
print(verified_df.duplicated().sum())
