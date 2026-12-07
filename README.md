# Netflix Customer Churn & Engagement Analytics

**Team Name:** Netflix Watchers
**Team Members:** Kirsten Perez, Mahek Kothari

## Overview

This project analyzes customer churn for a simulated Netflix subscriber base of 5,000 users, using demographic, behavioral, and subscription data to identify which customers are most likely to cancel their subscription and why.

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

## Key Results

- **Main churn drivers:** low watch hours and many days since last login, followed by the Basic plan, crypto or gift card payments, and having fewer than 4 profiles
- **Final model:** a tuned Random Forest that predicts churn with 97.5% accuracy and 0.997 ROC-AUC on the test set
- **Interpretability:** permutation importance and SHAP values show which factors drive each prediction, including why a specific subscriber is flagged
- **Retention strategies:** re-engage inactive subscribers, encourage more profiles, upgrade Basic subscribers, and switch subscribers to automatic payments

## Dashboard

An interactive dashboard (`dashboard/netflix_churn_dashboard.html`) that opens in any browser:
- **Filters:** age, gender, and region in a filter bar that stays at the top while scrolling
- **Charts:** churn rate by age and gender, region (map), watch hours, days since last login, number of profiles, plan, payment method, device, and favorite genre
- **Subscriber risk lookup:** search any test subscriber to see their churn probability and top 3 reasons from the final model

The notebook builds it from three files it saves: `dashboard_template.html` (HTML), `style.css` (CSS), and `script.js` (JavaScript, using Plotly.js).

## Repository Structure

```
├── README.md
├── requirements.txt
├── data/
│   └── README.md          # Info about the dataset (CSV files are created by the notebook, not committed)
├── notebooks/
│   └── netflix_churn_analysis.ipynb   # Analysis, modeling, and dashboard
├── dashboard/
│   ├── dashboard_template.html
│   ├── style.css
│   ├── script.js
│   └── netflix_churn_dashboard.html   # Finished dashboard
└── .gitignore
```

## Setup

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
