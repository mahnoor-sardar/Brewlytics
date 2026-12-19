import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

from sklearn.linear_model import LinearRegression
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    mean_absolute_percentage_error
)

# 1. Define dataset path
BASE_DIR = Path(__file__).resolve().parent.parent

DATA_FILE = (
    BASE_DIR
    / "Dataset"
    / "processed"
    / "daily_sales_features.csv"
)

# 2. Load dataset
df = pd.read_csv(DATA_FILE)

# 3. Sort data chronologically
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

print("Dataset Shape:", df.shape)

# 4. Select input features
features = [
    "day_of_week",
    "month",
    "revenue_lag_1",
    "revenue_lag_7",
    "revenue_lag_14",
    "revenue_lag_28",
    "revenue_rolling_mean_7",
    "revenue_rolling_mean_14",
    "revenue_rolling_mean_30"
]

X = df[features]

# 5. Select target variable
y = df["revenue"]

# 6. Chronological train-test split
split_index = int(len(df) * 0.80)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# 7. Train Linear Regression
model = LinearRegression()

model.fit(X_train, y_train)

# 8. Make predictions
y_pred = model.predict(X_test)

# 9. Evaluate model
mae = mean_absolute_error(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = mse ** 0.5
r2 = r2_score(y_test, y_pred)
mape = mean_absolute_percentage_error(y_test, y_pred) * 100

print("\n--- Linear Regression Forecast Results ---")

print("MAE:", mae)
print("MSE:", mse)
print("RMSE:", rmse)
print("R2 Score:", r2)
print("MAPE:", mape, "%")

# 10. Display actual vs predicted values
results = pd.DataFrame({
    "Date": df["date"].iloc[split_index:].values,
    "Actual Revenue": y_test.values,
    "Predicted Revenue": y_pred
})

print("\nActual vs Predicted Revenue:")
print(results.head(10))

# 11. Visualize actual vs predicted revenue

plt.figure(figsize=(12, 6))

plt.plot(
    results["Date"],
    results["Actual Revenue"],
    label="Actual Revenue"
)

plt.plot(
    results["Date"],
    results["Predicted Revenue"],
    label="Predicted Revenue"
)

plt.title("Linear Regression: Actual vs Predicted Daily Revenue")
plt.xlabel("Date")
plt.ylabel("Revenue (PKR)")

plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    BASE_DIR / "Dataset" / "processed" / "linear_regression_forecast.png"
)

plt.show()