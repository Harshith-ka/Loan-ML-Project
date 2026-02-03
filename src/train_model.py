import pandas as pd
import joblib
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from src.config import PROCESSED_DATA_PATH, MODEL_PATH, XGB_PARAMS, TARGET_COL

def train():
    df = pd.read_csv(PROCESSED_DATA_PATH)
    
    # Drop non-feature ID column
    if 'Loan_ID' in df.columns:
        df = df.drop(columns=['Loan_ID'])
        
    X = df.drop(columns=[TARGET_COL])
    y = df[TARGET_COL]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = XGBClassifier(**XGB_PARAMS)
    model.fit(X_train, y_train)
    
    # Save model
    joblib.dump(model, MODEL_PATH)
    print(f"Model trained and saved to {MODEL_PATH}")
    return model, X_test, y_test

if __name__ == "__main__":
    train()
