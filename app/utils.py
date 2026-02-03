import re
import pdfplumber

def extract_loan_data_from_pdf(file_path):
    # Base defaults
    data = {
        "Loan_ID": "LP" + str(re.sub(r"\D", "", file_path))[-3:] if re.sub(r"\D", "", file_path) else "LP999",
        "Gender": "Male",
        "Married": "No",
        "Dependents": "0",
        "Education": "Graduate",
        "Self_Employed": "No",
        "ApplicantIncome": 0.0,
        "CoapplicantIncome": 0.0,
        "LoanAmount": 0.0,
        "Loan_Amount_Term": 360.0,
        "Credit_Score": 750.0,
        "Credit_History": 1.0,
        "Property_Area": "Urban"
    }
    
    with pdfplumber.open(file_path) as pdf:
        text = "\n".join(page.extract_text() for page in pdf.pages if page.extract_text())
    
    # Fuzzy Numeric Extraction
    patterns = {
        "ApplicantIncome": [r"(?:Applicant|Monthly|Your|Base)\s*Income[:\s]*([\d,]+)", r"Salary[:\s]*([\d,]+)"],
        "CoapplicantIncome": [r"(?:Co-?applicant|Secondary)\s*Income[:\s]*([\d,]+)"],
        "LoanAmount": [r"(?:Loan|Requested)\s*Amount[:\s]*([\d,]+)", r"Principal[:\s]*([\d,]+)"],
        "Loan_Amount_Term": [r"(?:Term|Duration|Tenure|Period)[:\s]*(\d+)"],
        "Credit_Score": [r"(?:Credit|CIBIL)\s*(?:Score|Rating)[:\s]*([\d,]+)"]
    }

    for key, p_list in patterns.items():
        for pattern in p_list:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                val_str = match.group(1).replace(',', '').strip()
                try:
                    extracted_val = re.sub(r"[^\d.]", "", val_str)
                    if extracted_val:
                        data[key] = float(extracted_val)
                except:
                    continue
                break
    
    # Handle Credit History fallback if Score isn't found or as extra check
    if data["Credit_Score"] < 300: # Probably the 0/1 binary was found instead of a score
         data["Credit_History"] = float(data["Credit_Score"])
         data["Credit_Score"] = 750.0 if data["Credit_History"] == 1.0 else 600.0

    # Fuzzy Categorical Extraction
    mappings = {
        "Gender": {"Male": ["male", "gentleman", "boy"], "Female": ["female", "lady", "girl"]},
        "Married": {"Yes": ["yes", "married", "joint", "spouse"], "No": ["no", "single", "divorced", "widowed"]},
        "Education": {"Graduate": ["graduate", "degree", "phd", "masters", "doctorate", "university"], "Not Graduate": ["not graduate", "school", "none", "high school"]},
        "Self_Employed": {"Yes": ["yes", "self", "business", "freelance", "owner", "proprietor"], "No": ["no", "salaried", "employee", "work"]},
        "Property_Area": {"Urban": ["urban", "city", "metro", "downtown"], "Semiurban": ["semiurban", "town", "suburb", "outskirts"], "Rural": ["rural", "village", "farm", "countryside"]}
    }

    for field, options in mappings.items():
        for val, keys in options.items():
            if any(re.search(rf"\b{k}\b", text, re.IGNORECASE) for k in keys):
                data[field] = val
                break

    return data
