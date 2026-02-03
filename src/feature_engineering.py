import pandas as pd

def add_features(df: pd.DataFrame) -> pd.DataFrame:
    # Total Income
    df['Total_Income'] = df['ApplicantIncome'] + df['CoapplicantIncome']
    
    # Loan to Total Income Ratio
    df['Loan_To_Income'] = (df['LoanAmount'] * 1000) / (df['Total_Income'] + 1)
    
    # Income per Dependent (Simplified)
    # Mapping Dependents (0,1,2,3+) back to numeric for calculation if needed, 
    # but since it's already encoded in pre-processing, we'll keep it simple.
    
    return df

if __name__ == "__main__":
    from src.config import PROCESSED_DATA_PATH
    df = pd.read_csv(PROCESSED_DATA_PATH)
    df = add_features(df)
    df.to_csv(PROCESSED_DATA_PATH, index=False)
    print("Feature engineering complete.")
