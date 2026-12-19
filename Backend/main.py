
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from pathlib import Path
from ml.forecaster import RevenueForecaster

# ==========================================
# 1. CREATE FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Brewlytics API",
    description="Coffee Shop Sales Intelligence API",
    version="1.0.0"
)

# Allow the existing React frontend to communicate with the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://brewlytics-ags1.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# 2. LOAD SYNTHETIC DATASET
# ==========================================

BACKEND_DIR = Path(__file__).resolve().parent

DATA_FILE = (
    BACKEND_DIR
    / "data"
    / "pakistani_cafe_sales_synthetic.csv"
)

df = pd.read_csv(DATA_FILE)

df["transaction_date"] = pd.to_datetime(
    df["transaction_date"]
)

df["Weekday_Name"] = df["transaction_date"].dt.day_name()

df["Day_Type"] = df["Weekday_Name"].apply(
    lambda day: "Weekend"
    if day in ["Saturday", "Sunday"]
    else "Weekday"
)

print("Brewlytics dataset loaded successfully!")
print("Total transactions:", len(df))

# Load validated OLS Linear Regression revenue forecaster
forecaster = RevenueForecaster()
if forecaster.loaded:
    print("Brewlytics OLS forecast model loaded:", forecaster.metadata.get("model_name"))
else:
    print("Warning: Forecast model not loaded:", forecaster.load_error)


# ==========================================
# 3. ROOT ENDPOINT
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to Brewlytics API!",
        "status": "running"
    }


# ==========================================
# 4. HEALTH CHECK
# ==========================================

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Brewlytics",
        "dataset_loaded": True,
        "total_records": len(df)
    }


# ==========================================
# 5. DASHBOARD SUMMARY
# ==========================================

@app.get("/api/dashboard")
def dashboard():

    total_revenue = df["Revenue"].sum()
    total_transactions = len(df)
    total_units = df["transaction_qty"].sum()

    average_transaction_value = df["Revenue"].mean()

    total_locations = df["store_location"].nunique()

    product_revenue = (
        df.groupby("product_detail")["Revenue"].sum()
    )

    location_revenue = (
        df.groupby("store_location")["Revenue"].sum()
    )

    return {
        "total_revenue": round(float(total_revenue), 2),
        "total_transactions": int(total_transactions),
        "total_units_sold": int(total_units),
        "average_transaction_value": round(
            float(average_transaction_value), 2
        ),
        "total_locations": int(total_locations),
        "top_product": str(product_revenue.idxmax()),
        "top_city": str(location_revenue.idxmax()),
        "currency": "PKR",
        "data_source": "synthetic"
    }


# ==========================================
# 6. MONTHLY SALES ANALYSIS
# ==========================================

@app.get("/api/monthly-sales")
def monthly_sales():

    monthly = (
        df.groupby(df["transaction_date"].dt.month)
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count")
        )
        .reindex(range(1, 13), fill_value=0)
    )

    monthly.index.name = "month_number"

    month_names = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ]

    results = []

    for month_number, row in monthly.iterrows():
        results.append({
            "month": month_names[month_number - 1],
            "month_number": int(month_number),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"])
        })

    return {
        "year": 2025,
        "currency": "PKR",
        "monthly_sales": results
    }


# ==========================================
# 7. PRODUCT PERFORMANCE
# ==========================================

@app.get("/api/products")
def product_performance():

    revenue = (
        df.groupby("product_detail")["Revenue"]
        .sum()
        .sort_values(ascending=False)
    )

    quantity = (
        df.groupby("product_detail")["transaction_qty"]
        .sum()
        .sort_values(ascending=False)
    )

    top_revenue = []

    for product, value in revenue.head(10).items():
        top_revenue.append({
            "product": str(product),
            "revenue": round(float(value), 2)
        })

    top_quantity = []

    for product, value in quantity.head(10).items():
        top_quantity.append({
            "product": str(product),
            "quantity_sold": int(value)
        })

    return {
        "currency": "PKR",
        "top_products_by_revenue": top_revenue,
        "top_products_by_quantity": top_quantity
    }


# ==========================================
# 8. LOCATION-WISE PERFORMANCE
# ==========================================

@app.get("/api/locations")
def location_performance():

    location_summary = (
        df.groupby("store_location")
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count")
        )
        .sort_values("revenue", ascending=False)
    )

    total_revenue = df["Revenue"].sum()

    results = []

    for location, row in location_summary.iterrows():

        percentage = (
            row["revenue"] / total_revenue
        ) * 100

        results.append({
            "city": str(location),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"]),
            "revenue_percentage": round(float(percentage), 2)
        })

    return {
        "currency": "PKR",
        "locations": results
    }


# ==========================================
# 9. PAYMENT METHOD ANALYSIS
# ==========================================

@app.get("/api/payments")
def payment_performance():

    payment_summary = (
        df.groupby("payment_method")
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count")
        )
        .sort_values("revenue", ascending=False)
    )

    total_transactions = len(df)

    results = []

    for method, row in payment_summary.iterrows():

        percentage = (
            row["transactions"] / total_transactions
        ) * 100

        results.append({
            "payment_method": str(method),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"]),
            "transaction_percentage": round(
                float(percentage), 2
            )
        })

    return {
        "currency": "PKR",
        "payment_methods": results
    }


# ==========================================
# 10. HOURLY SALES ANALYSIS
# ==========================================

@app.get("/api/hourly-sales")
def hourly_sales():

    hourly = (
        df.groupby("Hour")
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count")
        )
        .sort_index()
    )

    results = []

    for hour, row in hourly.iterrows():

        results.append({
            "hour": int(hour),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"])
        })

    return {
        "currency": "PKR",
        "hourly_sales": results
    }


# ==========================================
# 11. WEEKDAY AND WEEKEND ANALYSIS
# ==========================================

@app.get("/api/weekly-sales")
def weekly_sales():

    day_type_summary = (
        df.groupby("Day_Type")
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count"),
            number_of_days=("transaction_date", "nunique")
        )
    )

    day_type_results = []

    for day_type, row in day_type_summary.iterrows():

        average_daily_revenue = (
            row["revenue"] / row["number_of_days"]
        )

        day_type_results.append({
            "day_type": str(day_type),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"]),
            "number_of_days": int(row["number_of_days"]),
            "average_daily_revenue": round(
                float(average_daily_revenue), 2
            )
        })

    weekday_order = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ]

    weekday_summary = (
        df.groupby("Weekday_Name")
        .agg(
            revenue=("Revenue", "sum"),
            transactions=("transaction_id", "count"),
            number_of_days=("transaction_date", "nunique")
        )
        .reindex(weekday_order)
    )

    weekday_results = []

    for day, row in weekday_summary.iterrows():

        weekday_results.append({
            "day": str(day),
            "revenue": round(float(row["revenue"]), 2),
            "transactions": int(row["transactions"]),
            "number_of_days": int(row["number_of_days"]),
            "average_daily_revenue": round(
                float(row["revenue"] / row["number_of_days"]), 2
            )
        })

    return {
        "currency": "PKR",
        "weekday_vs_weekend": day_type_results,
        "daily_weekday_performance": weekday_results
    }


# ==========================================
# 12. CATEGORY-WISE PERFORMANCE
# ==========================================

@app.get("/api/categories")
def category_performance():

    category_summary = (
        df.groupby("product_category")
        .agg(
            revenue=("Revenue", "sum"),
            quantity_sold=("transaction_qty", "sum"),
            transactions=("transaction_id", "count")
        )
        .sort_values("revenue", ascending=False)
    )

    total_revenue = df["Revenue"].sum()

    results = []

    for category, row in category_summary.iterrows():

        percentage = (
            row["revenue"] / total_revenue
        ) * 100

        average_revenue = (
            row["revenue"] / row["transactions"]
        )

        results.append({
            "category": str(category),
            "revenue": round(float(row["revenue"]), 2),
            "quantity_sold": int(row["quantity_sold"]),
            "transactions": int(row["transactions"]),
            "revenue_percentage": round(float(percentage), 2),
            "average_revenue_per_transaction": round(
                float(average_revenue), 2
            )
        })

    return {
        "currency": "PKR",
        "categories": results
    }


# ==========================================
# 13. VALIDATED OLS REVENUE FORECAST
# ==========================================

@app.get("/api/forecast")
def revenue_forecast(
    horizon: int = Query(
        default=7,
        ge=1,
        le=30,
        description="Number of future days to forecast recursively (1-30)."
    )
):
    if not forecaster.loaded:
        forecaster.reload()
    if not forecaster.loaded:
        raise HTTPException(
            status_code=503,
            detail=f"Forecast model unavailable: {forecaster.load_error}"
        )

    return forecaster.get_forecast_payload(horizon=horizon)
