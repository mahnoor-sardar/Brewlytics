
import pandas as pd
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# ---------------------------------------
# STEP 1: LOAD DATASET
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_FILE = BASE_DIR / "Dataset" / "processed" / "daily_sales_ml.csv"

df = pd.read_csv(DATA_FILE)

print("Dataset Shape:", df.shape)
print("\nDataset Preview:")
print(df.head())

# ---------------------------------------
# STEP 2: SELECT FEATURES AND TARGET
# ---------------------------------------

X = df[
    [
        "transactions",
        "units_sold",
        "average_transaction_value"
    ]
]

y = df["revenue"]

# ---------------------------------------
# STEP 3: SPLIT DATA
# ---------------------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)

print("\nTraining Records:", len(X_train))
print("Testing Records:", len(X_test))

# ---------------------------------------
# STEP 4: TRAIN LINEAR REGRESSION
# ---------------------------------------

model = LinearRegression()

model.fit(X_train, y_train)

# ---------------------------------------
# STEP 5: MAKE PREDICTIONS
# ---------------------------------------

y_pred = model.predict(X_test)

# ---------------------------------------
# STEP 6: EVALUATE MODEL
# ---------------------------------------

mae = mean_absolute_error(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = mse ** 0.5
r2 = r2_score(y_test, y_pred)

print("\n========== MODEL PERFORMANCE ==========")
print("MAE:", mae)
print("MSE:", mse)
print("RMSE:", rmse)
print("R2 Score:", r2)

# ---------------------------------------
# STEP 7: MODEL COEFFICIENTS
# ---------------------------------------

print("\n========== MODEL PARAMETERS ==========")
print("Intercept:", model.intercept_)

for feature, coefficient in zip(X.columns, model.coef_):
    print(feature, ":", coefficient)
