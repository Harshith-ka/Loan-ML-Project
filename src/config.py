import os

# Project Roots
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, 'data')
RAW_DATA_PATH = os.path.join(DATA_DIR, 'raw', 'loan_approval_dataset.csv')
PROCESSED_DATA_PATH = os.path.join(DATA_DIR, 'processed', 'cleaned_data.csv')

# Model Paths
MODEL_DIR = os.path.join(ROOT_DIR, 'models')
MODEL_PATH = os.path.join(MODEL_DIR, 'xgboost_loan_model.pkl')

# Report Paths
REPORTS_DIR = os.path.join(ROOT_DIR, 'reports')
FIGURES_DIR = os.path.join(REPORTS_DIR, 'figures')

# Hyperparameters
XGB_PARAMS = {
    'n_estimators': 200,
    'max_depth': 4,
    'learning_rate': 0.05,
    'random_state': 42,
    'eval_metric': 'logloss'
}

# New Schema Columns
CAT_COLS = ['Gender', 'Married', 'Dependents', 'Education', 'Self_Employed', 'Property_Area']
NUM_COLS = ['ApplicantIncome', 'CoapplicantIncome', 'LoanAmount', 'Loan_Amount_Term', 'Credit_History']
TARGET_COL = 'Loan_Status'
