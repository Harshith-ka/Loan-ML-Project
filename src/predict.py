import joblib
import pandas as pd
from app.schemas import LoanInput
from src.config import MODEL_PATH

def get_prediction(data: dict):
    model = joblib.load(MODEL_PATH)
    
    # Simple manual preprocessing matching app logic
    df = pd.DataFrame([data])
    df['loan_to_income'] = df['loan_amount'] / (df['income_annum'] + 1)
    df['total_assets'] = (
        df['residential_assets_value'] + 
        df['commercial_assets_value'] + 
        df['luxury_assets_value'] + 
        df['bank_asset_value']
    )
    df['loan_to_assets'] = df['loan_amount'] / (df['total_assets'] + 1)
    
    df['education'] = df['education'].map({'Graduate': 1, 'Not Graduate': 0})
    df['self_employed'] = df['self_employed'].map({'Yes': 1, 'No': 0})
    
    features = [
        'no_of_dependents', 'education', 'self_employed', 'income_annum',
        'loan_amount', 'loan_term', 'cibil_score', 'residential_assets_value',
        'commercial_assets_value', 'luxury_assets_value', 'bank_asset_value',
        'loan_to_income', 'total_assets', 'loan_to_assets'
    ]
    
    X = df[features]
    prob = model.predict_proba(X)[0][1]
    return "Approved" if prob > 0.5 else "Rejected", prob

if __name__ == "__main__":
    sample_data = {
        "no_of_dependents": 2,
        "education": "Graduate",
        "self_employed": "No",
        "income_annum": 5000000,
        "loan_amount": 1500000,
        "loan_term": 12,
        "cibil_score": 750,
        "residential_assets_value": 2000000,
        "commercial_assets_value": 0,
        "luxury_assets_value": 500000,
        "bank_asset_value": 800000
    }
    status, prob = get_prediction(sample_data)
    print(f"Prediction: {status} (Probability: {prob:.4f})")
