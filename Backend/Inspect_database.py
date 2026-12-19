import pandas as pd
import matplotlib.pyplot as plt

# Path to our original Excel dataset
file_path = "../Dataset/raw/Coffee Shop Sales.xlsx"

# Load the Transactions sheet
df = pd.read_excel(file_path, sheet_name="Transactions")

# Display the first five records
print(df.head())

# Display dataset dimensions
print("Dataset shape:", df.shape)

# Display column names
print("Columns:", df.columns.tolist())


# Display dataset information
print("\nDataset Information:")
print(df.info())

# Display statistical summary
print("\nStatistical Summary:")
print(df.describe())


# Check missing values
print("\nMissing Values:")
print(df.isnull().sum())

# Check duplicate rows
print("\nDuplicate Rows:")
print(df.duplicated().sum())

# Check duplicate transaction IDs
print("\nDuplicate Transaction IDs:")
print(df["transaction_id"].duplicated().sum())

# Check unique values in store locations
print("\nStore Locations:")
print(df["store_location"].unique())


# Check numerical data validity

print("\nMinimum Transaction Quantity:")
print(df["transaction_qty"].min())

print("\nMinimum Unit Price:")
print(df["unit_price"].min())

print("\nMinimum Revenue:")
print(df["Revenue"].min())

# Check whether revenue calculation is correct
calculated_revenue = df["transaction_qty"] * df["unit_price"]

print("\nIncorrect Revenue Records:")
print((df["Revenue"] != calculated_revenue).sum())

# Check date range
print("\nTransaction Date Range:")
print(df["transaction_date"].min())
print(df["transaction_date"].max())


# brewlytics
# Revenue analysis by store location

store_revenue = df.groupby("store_location")["Revenue"].sum()

print("\nTotal Revenue by Store:")
print(store_revenue)


# Calculate total revenue across all stores
total_revenue = df["Revenue"].sum()

# Calculate each store's revenue percentage
store_percentage = (store_revenue / total_revenue) * 100

print("\nOverall Revenue:")
print(total_revenue)

print("\nRevenue Contribution by Store (%):")
print(store_percentage.round(2))


# Product revenue analysis

product_revenue = (
    df.groupby("product_detail")["Revenue"]
    .sum()
    .sort_values(ascending=False)
)

print("\nTop 10 Products by Revenue:")
print(product_revenue.head(10))


# Product quantity analysis

product_quantity = (
    df.groupby("product_detail")["transaction_qty"]
    .sum()
    .sort_values(ascending=False)
)

print("\nTop 10 Products by Quantity Sold:")
print(product_quantity.head(10))


# Revenue by product category

category_revenue = (
    df.groupby("product_category")["Revenue"]
    .sum()
    .sort_values(ascending=False)
)

print("\nRevenue by Product Category:")
print(category_revenue)


# Quantity sold by product category

category_quantity = (
    df.groupby("product_category")["transaction_qty"]
    .sum()
    .sort_values(ascending=False)
)

print("\nQuantity Sold by Product Category:")
print(category_quantity)


# Average revenue per unit by category

category_average = (
    category_revenue / category_quantity
).sort_values(ascending=False)

print("\nAverage Revenue Per Unit by Category:")
print(category_average.round(2))


# Revenue by hour

hourly_revenue = (
    df.groupby("Hour")["Revenue"]
    .sum()
    .sort_index()
)

print("\nRevenue by Hour:")
print(hourly_revenue)

# Find the hour with highest revenue
peak_hour = hourly_revenue.idxmax()

print("\nPeak Revenue Hour:")
print(peak_hour)

print("Peak Hour Revenue:")
print(hourly_revenue.max())


# Number of transactions by hour

hourly_transactions = (
    df.groupby("Hour")["transaction_id"]
    .count()
    .sort_index()
)

print("\nTransactions by Hour:")
print(hourly_transactions)

# Find busiest hour
busiest_hour = hourly_transactions.idxmax()

print("\nBusiest Transaction Hour:")
print(busiest_hour)

print("Number of Transactions:")
print(hourly_transactions.max())



# Revenue by weekday

weekday_revenue = df.groupby("Weekday.1")["Revenue"].sum()

# Arrange weekdays in calendar order
weekday_order = [
    "Mon", "Tue", "Wed", "Thu",
    "Fri", "Sat", "Sun"
]

weekday_revenue = weekday_revenue.reindex(weekday_order)

print("\nRevenue by Weekday:")
print(weekday_revenue.round(2))

# Identify highest revenue weekday
print("\nHighest Revenue Weekday:")
print(weekday_revenue.idxmax())

print("Revenue:")
print(round(weekday_revenue.max(), 2))


# Create a weekday/weekend classification

df["Day_Type"] = df["Weekday.1"].apply(
    lambda day: "Weekend" if day in ["Sat", "Sun"] else "Weekday"
)

# Calculate total revenue by day type
day_type_revenue = df.groupby("Day_Type")["Revenue"].sum()

# Count unique dates in each group
day_type_days = df.groupby("Day_Type")["transaction_date"].nunique()

# Calculate average daily revenue
average_daily_revenue = day_type_revenue / day_type_days

print("\nTotal Revenue by Day Type:")
print(day_type_revenue.round(2))

print("\nNumber of Days:")
print(day_type_days)

print("\nAverage Daily Revenue:")
print(average_daily_revenue.round(2))


# Monthly revenue analysis

monthly_revenue = (
    df.groupby("Month.1")["Revenue"]
    .sum()
)

# Arrange months chronologically
month_order = [
    "Jan", "Feb", "Mar",
    "Apr", "May", "Jun"
]

monthly_revenue = monthly_revenue.reindex(month_order)

print("\nMonthly Revenue:")
print(monthly_revenue.round(2))

# Identify the highest revenue month
print("\nBest Revenue Month:")
print(monthly_revenue.idxmax())

print("Highest Monthly Revenue:")
print(round(monthly_revenue.max(), 2))

# Monthly transaction analysis

monthly_transactions = (
    df.groupby("Month.1")["transaction_id"]
    .count()
)

monthly_transactions = monthly_transactions.reindex(month_order)

print("\nMonthly Transactions:")
print(monthly_transactions)

print("\nMonth with Highest Transactions:")
print(monthly_transactions.idxmax())

print("Highest Transaction Count:")
print(monthly_transactions.max())

# Average transaction value by month

monthly_average_transaction = (
    monthly_revenue / monthly_transactions
)

print("\nAverage Transaction Value by Month:")
print(monthly_average_transaction.round(2))

print("\nHighest Average Transaction Value Month:")
print(monthly_average_transaction.idxmax())

print("Highest Average Transaction Value:")
print(round(monthly_average_transaction.max(), 2))

# Average daily revenue by month

monthly_days = df.groupby("Month.1")["transaction_date"].nunique()

monthly_daily_revenue = (
    monthly_revenue / monthly_days.reindex(month_order)
)

print("\nAverage Daily Revenue by Month:")
print(monthly_daily_revenue.round(2))

print("\nAverage Daily Revenue by Month:")
print(monthly_daily_revenue.round(2))

print("\nBest Month by Average Daily Revenue:")
print(monthly_daily_revenue.idxmax())

print("Highest Average Daily Revenue:")
print(round(monthly_daily_revenue.max(), 2))


# Monthly revenue by store

store_monthly_revenue = pd.pivot_table(
    df,
    values="Revenue",
    index="Month.1",
    columns="store_location",
    aggfunc="sum"
)

store_monthly_revenue = store_monthly_revenue.reindex(month_order)

print("\nMonthly Revenue by Store:")
print(store_monthly_revenue.round(2))

# Category revenue by store

store_category_revenue = pd.pivot_table(
    df,
    values="Revenue",
    index="store_location",
    columns="product_category",
    aggfunc="sum",
    fill_value=0
)

print("\nCategory Revenue by Store:")
print(store_category_revenue.round(2))

# Average unit price by category

average_price_category = (
    df.groupby("product_category")["unit_price"]
    .mean()
    .sort_values(ascending=False)
)

print("\nAverage Selling Price by Category:")
print(average_price_category.round(2))

# Best-selling product in each category

best_products = (
    df.groupby(["product_category", "product_detail"])["transaction_qty"]
    .sum()
    .reset_index()
)

best_products = best_products.loc[
    best_products.groupby("product_category")["transaction_qty"].idxmax()
]

print("\nBest-Selling Product in Each Category:")
print(
    best_products.sort_values(
        "transaction_qty",
        ascending=False
    ).to_string(index=False)
)

# Validate date-related columns

df["Calculated_Month"] = df["transaction_date"].dt.month

df["Calculated_Weekday"] = (
    df["transaction_date"].dt.day_of_week + 1)

df["Calculated_Hour"] = pd.to_datetime(
    df["transaction_time"],
    format="%H:%M:%S"
).dt.hour

print("\nIncorrect Month Records:")
print((df["Month"] != df["Calculated_Month"]).sum())

print("\nIncorrect Weekday Records:")
print((df["Weekday"] != df["Calculated_Weekday"]).sum())

print("\nIncorrect Hour Records:")
print((df["Hour"] != df["Calculated_Hour"]).sum())

# 1. Monthly revenue chart

plt.figure(figsize=(10, 5))

plt.bar(monthly_revenue.index, monthly_revenue.values)

plt.title("Monthly Revenue")
plt.xlabel("Month")
plt.ylabel("Revenue")

plt.tight_layout()
plt.show()


# 2. Revenue by store

plt.figure(figsize=(10, 5))

plt.bar(store_revenue.index, store_revenue.values)

plt.title("Revenue by Store")
plt.xlabel("Store Location")
plt.ylabel("Revenue")

plt.xticks(rotation=15)

plt.tight_layout()
plt.show()


# 3. Revenue by product category

plt.figure(figsize=(10, 5))

plt.bar(category_revenue.index, category_revenue.values)

plt.title("Revenue by Product Category")
plt.xlabel("Product Category")
plt.ylabel("Revenue")

plt.xticks(rotation=45, ha="right")

plt.tight_layout()
plt.show()


# 4. Revenue by hour

plt.figure(figsize=(10, 5))

plt.plot(
    hourly_revenue.index,
    hourly_revenue.values,
    marker="o"
)

plt.title("Hourly Revenue Trend")
plt.xlabel("Hour")
plt.ylabel("Revenue")

plt.xticks(range(6, 21))

plt.grid(True)
plt.tight_layout()
plt.show()


# Daily revenue analysis

daily_revenue = (
    df.groupby("transaction_date")["Revenue"]
    .sum()
    .sort_index()
)

print("\nAverage Daily Revenue:")
print(round(daily_revenue.mean(), 2))


# 5. Daily revenue trend

plt.figure(figsize=(12, 5))

plt.plot(
    daily_revenue.index,
    daily_revenue.values
)

plt.title("Daily Revenue Trend")
plt.xlabel("Date")
plt.ylabel("Revenue")

plt.xticks(rotation=45)

plt.grid(True)
plt.tight_layout()
plt.show()


# 6. Transactions by month

plt.figure(figsize=(10, 5))

plt.bar(
    monthly_transactions.index,
    monthly_transactions.values
)

plt.title("Monthly Transaction Count")
plt.xlabel("Month")
plt.ylabel("Number of Transactions")

plt.tight_layout()
plt.show()


# 7. Revenue by weekday

plt.figure(figsize=(10, 5))

plt.bar(
    weekday_revenue.index,
    weekday_revenue.values
)

plt.title("Revenue by Weekday")
plt.xlabel("Weekday")
plt.ylabel("Revenue")

plt.tight_layout()
plt.show()


# Final dataset summary

print("\n========== BREWLYTICS DATASET SUMMARY ==========")

print("Total Records:", len(df))

print("Total Stores:", df["store_location"].nunique())

print("Total Product Categories:", df["product_category"].nunique())

print("Total Unique Products:", df["product_detail"].nunique())

print("Total Transactions:", df["transaction_id"].nunique())

print("Total Units Sold:", df["transaction_qty"].sum())

print("Total Revenue:", round(df["Revenue"].sum(), 2))

print("Average Transaction Value:", round(
    df["Revenue"].sum() / df["transaction_id"].nunique(), 2
))

print("Average Daily Revenue:", round(daily_revenue.mean(), 2))

print("Dataset Start Date:", df["transaction_date"].min())

print("Dataset End Date:", df["transaction_date"].max())

print("Missing Values:", df.isnull().sum().sum())

print("Duplicate Rows:", df.duplicated().sum())

print("===============================================")
