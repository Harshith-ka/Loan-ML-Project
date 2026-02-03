import pandas as pd
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix, roc_curve, auc
from src.config import MODEL_PATH, FIGURES_DIR, PROCESSED_DATA_PATH, TARGET_COL
import os

def evaluate():
    if not os.path.exists(FIGURES_DIR):
        os.makedirs(FIGURES_DIR)
        
    df = pd.read_csv(PROCESSED_DATA_PATH)
    if 'Loan_ID' in df.columns:
        df = df.drop(columns=['Loan_ID'])
        
    X = df.drop(columns=[TARGET_COL])
    y = df[TARGET_COL]
    
    model = joblib.load(MODEL_PATH)
    y_pred = model.predict(X)
    y_prob = model.predict_proba(X)[:, 1]
    
    # Classification Report
    print("Classification Report:")
    print(classification_report(y, y_pred))
    
    # Visualizations (save to reports/figures)
    plt.figure(figsize=(8, 6))
    sns.heatmap(confusion_matrix(y, y_pred), annot=True, fmt='d', cmap='Blues')
    plt.savefig(os.path.join(FIGURES_DIR, 'confusion_matrix.png'))
    plt.close()
    
    print(f"Evaluation results saved to {FIGURES_DIR}")

if __name__ == "__main__":
    evaluate()
