import pandas as pd
import numpy as np

def generate_data(n_samples=4269):
    np.random.seed(42)
    
    data = {
        'Loan_ID': [f'LP{str(i).zfill(6)}' for i in range(1, n_samples + 1)],
        'Gender': np.random.choice(['Male', 'Female'], n_samples),
        'Married': np.random.choice(['Yes', 'No'], n_samples),
        'Dependents': np.random.choice(['0', '1', '2', '3+'], n_samples),
        'Education': np.random.choice(['Graduate', 'Not Graduate'], n_samples),
        'Self_Employed': np.random.choice(['Yes', 'No'], n_samples),
        'ApplicantIncome': np.random.randint(1500, 80000, n_samples),
        'CoapplicantIncome': np.random.randint(0, 40000, n_samples),
        'LoanAmount': np.random.randint(10, 700, n_samples),
        'Loan_Amount_Term': np.random.choice([12, 36, 60, 84, 120, 180, 240, 300, 360], n_samples),
        'Credit_History': np.random.choice([1.0, 0.0], n_samples, p=[0.8, 0.2]),
        'Property_Area': np.random.choice(['Urban', 'Semiurban', 'Rural'], n_samples),
        'Loan_Status': np.random.choice(['Y', 'N'], n_samples)
    }
    
    df = pd.DataFrame(data)
    
    # Logic to make it non-random
    # 1. Credit History is key
    df.loc[df['Credit_History'] == 1.0, 'Loan_Status'] = np.random.choice(['Y', 'N'], len(df[df['Credit_History'] == 1.0]), p=[0.9, 0.1])
    df.loc[df['Credit_History'] == 0.0, 'Loan_Status'] = np.random.choice(['Y', 'N'], len(df[df['Credit_History'] == 0.0]), p=[0.1, 0.9])
    
    # 2. Income vs Loan Relationship
    df.loc[(df['ApplicantIncome'] + df['CoapplicantIncome']) / 100 < df['LoanAmount'], 'Loan_Status'] = 'N'

    df.to_csv('data/raw/loan_approval_dataset.csv', index=False)
    print("New schema dataset generated: data/raw/loan_approval_dataset.csv")

if __name__ == "__main__":
    generate_data()
