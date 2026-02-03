from pydantic import BaseModel
from typing import Literal

class LoanInput(BaseModel):
    Loan_ID: str = "LP001"
    Gender: Literal['Male', 'Female']
    Married: Literal['Yes', 'No']
    Dependents: Literal['0', '1', '2', '3+']
    Education: Literal['Graduate', 'Not Graduate']
    Self_Employed: Literal['Yes', 'No']
    ApplicantIncome: float
    CoapplicantIncome: float
    LoanAmount: float
    Loan_Amount_Term: float
    Credit_Score: float = 750.0
    Credit_History: float = 1.0 # Internal mapping
    Property_Area: Literal['Urban', 'Semiurban', 'Rural']

class PredictionResponse(BaseModel):
    loan_status: Literal['Approved', 'Rejected']
    approval_probability: float
    risk_score: float
    recommendation: str
    shap_contributions: dict[str, float]
    input_data: dict # To return extracted data back to UI
