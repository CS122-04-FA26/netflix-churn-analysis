# Data

This folder holds the raw and cleaned datasets used in this project. The CSV files are **not** committed to the repo (see the root `.gitignore`). The notebook downloads the raw data and creates the cleaned data automatically when it runs.

## Download Instructions

Running `notebooks/netflix_churn_analysis.ipynb` downloads the dataset from Kaggle with `kagglehub` and saves it here. To download it manually instead:

1. Go to the Kaggle dataset page:
   [Netflix Customer Churn & Engagement Analytics](https://www.kaggle.com/datasets/zeyadmohamed26/netflix-customer-churn-and-engagement-analytics)
2. Click **Download** (you'll need a free Kaggle account, and Kaggle may ask you to accept the dataset's terms).
3. Unzip the download and place the CSV in this folder as:
   ```
   data/netflix_customer_churn.csv
   ```

## Files

| File | Rows | Columns | Description |
|---|---|---|---|
| `netflix_customer_churn.csv` | 5,000 | 14 | Raw subscriber-level churn, engagement, and demographic data from Kaggle |
| `netflix_churn_clean.csv` | 5,000 | 13 | Cleaned data created by the notebook and used for the analysis and models |

## Columns (Raw Data)

| Column | Type | Description |
|---|---|---|
| `customer_id` | string | Unique anonymous subscriber ID (UUID) |
| `age` | integer | Customer age (18-70) |
| `gender` | string | Female, Male, Other |
| `subscription_type` | string | Basic, Standard, Premium |
| `watch_hours` | float | Total cumulative monthly streaming hours |
| `last_login_days` | integer | Days since last login (0-60) |
| `region` | string | Africa, Asia, Europe, North America, Oceania, South America |
| `device` | string | Desktop, Laptop, Mobile, TV, Tablet |
| `monthly_fee` | float | Monthly fee in USD (8.99, 13.99, 17.99) |
| `churned` | integer | Target variable: 0 = Active, 1 = Churned |
| `payment_method` | string | Credit Card, Crypto, Debit Card, Gift Card, PayPal |
| `number_of_profiles` | integer | Active profiles on the account (1-5) |
| `avg_watch_time_per_day` | float | Average daily streaming hours |
| `favorite_genre` | string | Action, Comedy, Documentary, Drama, Horror, Romance, Sci-Fi |

## Changes in the Cleaned Data

`netflix_churn_clean.csv` has the same 5,000 rows (none were removed, since there were no missing values or duplicates) with these changes:

- **Dropped `monthly_fee`:** each plan has exactly one price, so it repeats `subscription_type`.
- **Dropped `avg_watch_time_per_day`:** it had impossible values (up to 98.42 hours per day).
- **Added `age_group`:** Young Adult (18-24), Adult (25-44), Middle-Aged (45-64), Senior (65-70).

## License

CC0 1.0 Public Domain: free to use for academic, personal, or commercial purposes.
