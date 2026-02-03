# Loan Approval Prediction System

Automated loan processing and credit risk assessment system using XGBoost.

## Project Structure
- `data/`: Raw and processed data.
- `src/`: Core logic (preprocessing, training, evaluation).
- `models/`: Saved ML models (.pkl).
- `reports/`: Performance metrics and visualizations.
- `app/`: FastAPI implementation.
- `tests/`: Unit tests.

## Features
- **Input**: Dependents, Education, Income, Loan Amount, CIBIL Score, Assets, etc.
- **Output**: Loan Approval Decision, Risk Score, Approval Probability.
- **Algorithm**: XGBoost Classifier.

## How to Run

### 1. Setup Environment
```bash
pip install -r requirements.txt
```

### 2. Run Pipeline
```bash
# Preprocess and Feature Engineering
python src/data_preprocessing.py
python src/feature_engineering.py

# Train and Evaluate
python src/train_model.py
python src/evaluate_model.py
```

### 3. Run API
```bash
uvicorn app.main:app --reload
```

### 4. Test (Optional)
```bash
pytest tests/test_prediction.py
```

## Results
- **Accuracy**: Balanced performance on approval/rejection.
- **Top Features**: CIBIL Score, Loan to Income Ratio.
- Check `reports/figures/` for visualization.

#Frontend
npm install 
npm run dev 
