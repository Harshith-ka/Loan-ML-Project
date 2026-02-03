from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd
import numpy as np
import shutil
from app.schemas import LoanInput, PredictionResponse
from app.utils import extract_loan_data_from_pdf
from src.config import MODEL_PATH
import os

app = FastAPI(title="Loan Approval Prediction API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import shap

# Load model globally
model = joblib.load(MODEL_PATH)
# Initialize SHAP explainer
explainer = shap.TreeExplainer(model)

def preprocess_input(data: dict):
    # Map Credit_Score to Credit_History if provided
    if "Credit_Score" in data:
        data["Credit_History"] = 1.0 if float(data["Credit_Score"]) >= 700 else 0.0

    # Convert input to DataFrame
    df = pd.DataFrame([data])
    
    # Drop Loan_ID if present in dict
    if 'Loan_ID' in df.columns:
        df = df.drop(columns=['Loan_ID'])
    
    # Feature Engineering
    df['Total_Income'] = df['ApplicantIncome'] + df['CoapplicantIncome']
    df['Loan_To_Income'] = (df['LoanAmount'] * 1000) / (df['Total_Income'] + 1)
    
    # Encoding (Manual mapping to match training)
    df['Gender'] = df['Gender'].map({'Male': 1, 'Female': 0})
    df['Married'] = df['Married'].map({'Yes': 1, 'No': 0})
    df['Dependents'] = df['Dependents'].map({'0': 0, '1': 1, '2': 2, '3+': 3})
    df['Education'] = df['Education'].map({'Graduate': 0, 'Not Graduate': 1})
    df['Self_Employed'] = df['Self_Employed'].map({'Yes': 1, 'No': 0})
    df['Property_Area'] = df['Property_Area'].map({'Urban': 2, 'Semiurban': 1, 'Rural': 0})
    
    # Feature order must match training
    features = [
        'Gender', 'Married', 'Dependents', 'Education', 'Self_Employed',
        'ApplicantIncome', 'CoapplicantIncome', 'LoanAmount', 'Loan_Amount_Term',
        'Credit_History', 'Property_Area', 'Total_Income', 'Loan_To_Income'
    ]
    # Ensure all columns exist and are numeric (fill NaNs with 0)
    for col in features:
        if col not in df.columns:
            df[col] = 0
    
    return df[features].fillna(0)

@app.post("/predict", response_model=PredictionResponse)
def predict_loan(data: LoanInput):
    input_dict = data.model_dump()
    X = preprocess_input(input_dict)
    return calculate_prediction(X, input_dict)

@app.post("/predict-pdf", response_model=PredictionResponse)
async def predict_pdf(file: UploadFile = File(...)):
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    try:
        extracted_data = extract_loan_data_from_pdf(temp_path)
        X = preprocess_input(extracted_data)
        return calculate_prediction(X, extracted_data)
    finally:
        os.remove(temp_path)

def calculate_prediction(X, input_data):
    prob = model.predict_proba(X)[0][1]
    status = "Approved" if prob > 0.5 else "Rejected"
    risk_score = (1 - prob) * 100
    
    # SHAP Explainability
    shap_values = explainer.shap_values(X)
    if isinstance(shap_values, list):
         contributions = shap_values[1][0] 
    else:
         contributions = shap_values[0]

    feature_names = X.columns.tolist()
    shap_dict = {name: float(val) for name, val in zip(feature_names, contributions)}

    # Recommendation logic based on new features
    if status == "Approved":
        recommendation = "Low Risk. Approved for standard interest rates."
    elif prob > 0.3:
        recommendation = "Marginal Risk. Consider higher collateral or shorter term."
    else:
        recommendation = "High Risk. Application rejected based on profile."
        
    return {
        "loan_status": status,
        "approval_probability": round(float(prob), 4),
        "risk_score": round(float(risk_score), 2),
        "recommendation": recommendation,
        "shap_contributions": shap_dict,
        "input_data": input_data
    }

@app.get("/")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}
