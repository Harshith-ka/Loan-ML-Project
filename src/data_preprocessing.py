import pandas as pd
from sklearn.preprocessing import LabelEncoder
from src.config import RAW_DATA_PATH, PROCESSED_DATA_PATH, CAT_COLS

def load_and_preprocess():
    df = pd.read_csv(RAW_DATA_PATH)
    
    # Fill missing values if any (synthetic data has none, but good practice)
    df = df.dropna()
    
    le = LabelEncoder()
    for col in CAT_COLS:
        df[col] = le.fit_transform(df[col])
        
    # Map Target: Y -> 1, N -> 0
    df['Loan_Status'] = df['Loan_Status'].map({'Y': 1, 'N': 0})
    
    df.to_csv(PROCESSED_DATA_PATH, index=False)
    return df

if __name__ == "__main__":
    load_and_preprocess()
    print("Preprocessing complete.")
