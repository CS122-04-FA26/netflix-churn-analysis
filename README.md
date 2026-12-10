# Netflix Customer Churn & Engagement Analytics

**Team Name:** Netflix Watchers | **Team Members:** Kirsten Perez, Mahek Kothari

## Overview

This project analyzes customer churn for a Netflix subscriber dataset of 5,000 users, using demographic, behavioral, and subscription data to identify which customers are most likely to cancel their subscription and why.

## Problem Statement

Which subscribers are most likely to cancel their Netflix subscription, and what behavioral or account level factors best explain why? Can these risk factors be made into retention strategies?

## Goal

Build a churn-risk product consisting of:
- A trained classification model that scores subscribers by churn probability
- An interpretability layer explaining why a given subscriber is flagged as at-risk
- A dashboard for exploring churn drivers by segment (plan tier, region, payment method, engagement level)

## Dataset

- **Source:** [Netflix Customer Churn & Engagement Analytics](https://www.kaggle.com/datasets/zeyadmohamed26/netflix-customer-churn-and-engagement-analytics) (Kaggle, CC0 license)
- **Size:** 5,000 rows × 14 columns, no missing values (5,000 rows × 13 columns after cleaning)
- **Key fields:** age, gender, subscription_type, watch_hours, last_login_days, region, device, monthly_fee, churned, payment_method, number_of_profiles, avg_watch_time_per_day, favorite_genre

The data is synthetic, so patterns may not match real subscribers. The raw CSV is not committed to this repo (see `.gitignore`). The notebook downloads it automatically from Kaggle.

### Data Dictionary

| Column | Description |
|---|---|
| customer_id | Unique ID for each subscriber |
| age | Age in years (18–70) |
| gender | Female, Male, or Other |
| subscription_type | Plan: Basic, Standard, or Premium |
| watch_hours | Total hours watched (0.01–110.4) |
| last_login_days | Days since the subscriber last logged in (0–60) |
| region | Africa, Asia, Europe, North America, Oceania, or South America |
| device | Main device: Desktop, Laptop, Mobile, Tablet, or TV |
| monthly_fee | Monthly price of the plan ($8.99, $13.99, or $17.99); dropped during cleaning |
| churned | Target: 1 = cancelled, 0 = stayed |
| payment_method | Credit Card, Debit Card, PayPal, Gift Card, or Crypto |
| number_of_profiles | Number of profiles on the account (1–5) |
| avg_watch_time_per_day | Average daily watch time, calculated from watch_hours and last_login_days; dropped during cleaning because of impossible values |
| favorite_genre | Action, Comedy, Documentary, Drama, Horror, Romance, or Sci-Fi |
| age_group | Added during cleaning: Young Adult (18–24), Adult (25–44), Middle-Aged (45–64), Senior (65–70) |

## Key Results

- **Main churn drivers:** low watch hours and many days since last login, followed by the Basic plan, crypto or gift card payments, and having fewer than 4 profiles
- **Final model:** a tuned Random Forest that predicts churn with 97.5% accuracy and 0.997 ROC-AUC on the test set
- **Interpretability:** permutation importance and SHAP values show which factors drive each prediction, including why a specific subscriber is flagged
- **Retention strategies:** re-engage inactive subscribers, encourage more profiles, upgrade Basic subscribers, and switch subscribers to automatic payments

All charts from the notebook are saved in `figures/`.

## Dashboard

An interactive dashboard (`dashboard/netflix_churn_dashboard.html`) that opens in any browser:
- **Filters:** age, gender, and region in a filter bar that stays at the top while scrolling
- **Charts:** churn rate by age and gender, region (map), watch hours, days since last login, number of profiles, plan, payment method, device, and favorite genre
- **Subscriber risk lookup:** browse all 1,000 test subscribers to see each one's churn probability and top 3 reasons from the final model

The notebook saves the dashboard code in `src/` as three files: `dashboard_template.html` (HTML), `style.css` (CSS), and `script.js` (JavaScript, using Plotly.js). It then combines them with the data into the finished page in `dashboard/`.

## Repository Structure

```
├── README.md
├── requirements.txt
├── data/
│   └── README.md                       # Info about the dataset (CSV files are created by the notebook, not committed)
├── notebooks/
│   └── netflix_churn_analysis.ipynb    # Analysis, modeling, and dashboard
├── figures/                            # Charts saved by the notebook
├── src/
│   ├── dashboard_template.html         # Dashboard layout (HTML)
│   ├── style.css                       # Dashboard styles (CSS)
│   └── script.js                       # Dashboard charts, filters, and lookup (JavaScript)
├── dashboard/
│   └── netflix_churn_dashboard.html    # Finished dashboard
├── docs/
│   └── CS122_Final_Project_Report.pdf  # Final project report
└── .gitignore
```

## How to Run

1. Clone the repo:
   ```
   git clone https://github.com/CS122-04-FA26/NetflixWatchers-Netflix-Engagement.git
   cd NetflixWatchers-Netflix-Engagement
   ```
2. Create a virtual environment and install dependencies:
   ```
   python -m venv .venv
   source .venv/bin/activate   # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```
   (Or: `pip install pandas matplotlib scikit-learn shap kagglehub joblib`)
3. Open `notebooks/netflix_churn_analysis.ipynb` and run all cells. It downloads the dataset, saves the cleaned data and final model, and builds the dashboard.
4. Open `dashboard/netflix_churn_dashboard.html` in a web browser (internet is needed to load the charts).

## Potential Users

Subscription-business analysts, product managers, and customer retention/marketing teams.
