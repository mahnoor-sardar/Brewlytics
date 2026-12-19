# ☕ Brewlytics — Coffee Shop Sales Intelligence

**An end-to-end data analytics and machine learning dashboard for coffee shop sales intelligence.**

Brewlytics transforms coffee shop transaction data into meaningful business insights through data preprocessing, exploratory data analysis, interactive visualizations, and Linear Regression-based revenue forecasting.

The project uses a synthetic Pakistani café sales dataset to demonstrate a complete data science workflow, from raw transaction data to an interactive analytics dashboard.

## ✨ Features

- **Sales Analytics:** Monitor total revenue, transactions, units sold, and average transaction value.
- **Product Analytics:** Explore product performance and identify top-selling products.
- **Branch Analytics:** Compare sales performance across different café locations.
- **Payment Insights:** Analyze customer payment methods.
- **Time-Based Analysis:** Explore hourly, daily, weekly, and monthly sales patterns.
- **Revenue Forecasting:** Predict future daily revenue using a Linear Regression model.
- **Interactive Dashboard:** Explore business metrics through a React-based interface.
- **REST API:** Access analytics and forecasting results through FastAPI endpoints.

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn, Linear Regression |
| Model Persistence | Joblib |
| Data Visualization | Matplotlib, Seaborn |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Architecture

```text
Brewlytics/
│
├── Backend/
│   ├── ml/
│   │   ├── features.py
│   │   ├── forecaster.py
│   │   └── train_validated_linear_regression.py
│   │
│   ├── models/
│   │   ├── linear_regression_metadata.json
│   │   ├── linear_regression_revenue_model.joblib
│   │   └── plots/
│   │
│   ├── main.py
│   ├── generate_synthetic_data.py
│   ├── clean_dataset.py
│   ├── analyze_synthetic_data.py
│   ├── prepare_ml_dataset.py
│   └── feature_engineering.py
│
├── Dataset/
│   └── (datasets excluded from Git)
│
├── Frontend/
│   ├── public/
│   │   └── images/
│   └── src/
│
└── README.md
```

## 📊 Dataset

Brewlytics uses a synthetic Pakistani café sales dataset containing:

- 100,000 transactions
- 5 Pakistani cities
- 15 products
- 4 product categories
- 4 payment methods
- Transaction dates covering January–December 2025
- Revenue represented in Pakistani Rupees (PKR)

**Cities included:**
Islamabad, Lahore, Karachi, Abbottabad, and Peshawar.

The dataset is synthetically generated for educational and development purposes. It does not represent actual café sales or verified market behavior.

## 🤖 Machine Learning

Brewlytics implements **Linear Regression** for daily revenue forecasting.

### ML Workflow

1. Data cleaning and validation
2. Daily sales aggregation
3. Feature engineering
4. Chronological train-validation-test evaluation
5. Linear Regression model training
6. Model evaluation using regression metrics
7. Forecast generation through the FastAPI backend

### Model Evaluation

The selected model uses two features:

- Weekend indicator
- Previous 30-day rolling average revenue

Final holdout evaluation:

| Metric | Result |
|---|---:|
| MAE | PKR 9,929.51 |
| RMSE | PKR 12,450.64 |
| R² | -0.0496 |
| MAPE | 5.54% |

**Important limitation:** The synthetic dataset has very weak temporal patterns. The model performs better than a previous-day baseline but is approximately tied with a historical-mean baseline. These results should not be interpreted as evidence of real-world forecasting performance.

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/mahnoor-sardar/Brewlytics.git
cd Brewlytics
```

### 2. Set Up the Backend

```bash
cd Backend

python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi uvicorn pandas numpy scikit-learn matplotlib seaborn joblib
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd Frontend

npm install

npm run dev
```

Open the local development URL displayed by Vite, normally:

`http://127.0.0.1:5173`

## 🔌 API Endpoints

| Endpoint | Description |
|---|---|
| `/` | Backend welcome endpoint |
| `/api/health` | API health check |
| `/api/dashboard` | Dashboard overview |
| `/api/monthly-sales` | Monthly revenue analysis |
| `/api/products` | Product performance |
| `/api/locations` | Location-based analytics |
| `/api/payments` | Payment method analysis |
| `/api/hourly-sales` | Hourly sales analysis |
| `/api/weekly-sales` | Weekly sales analysis |
| `/api/categories` | Category performance |
| `/api/forecast?horizon=7` | Revenue forecast |

The forecasting endpoint supports a forecast horizon of 1–30 days.

## 🚧 Current Limitations

- The current dataset is synthetic rather than real POS transaction data.
- The forecasting model is an experimental baseline.
- Real-world forecasting performance has not yet been established.
- Model improvements require representative historical café sales data.

## 🔮 Future Improvements

- Integration with real café POS datasets.
- More advanced forecasting experiments.
- Improved model evaluation using real business data.
- Additional customer and product intelligence.
- Deployment of the dashboard and backend.

## 👩‍💻 Author

**Mahnoor Sardar**

Computer Science | Data Science & Machine Learning Enthusiast

GitHub: [@mahnoor-sardar](https://github.com/mahnoor-sardar)

---

*Brewlytics — Turning coffee shop data into business insights.* ☕
