from fpdf import FPDF
import os

class NoisyPDF(FPDF):
    def header(self):
        self.set_font("helvetica", "B", 8)
        self.set_text_color(200)
        self.cell(0, 10, "INTERNAL BANK DOCUMENT - CONFIDENTIAL - DO NOT DISTRIBUTE", align="L")
        self.ln(10)

def create_noisy_pdf(filename):
    pdf = NoisyPDF()
    pdf.add_page()
    
    # Random Header Blocks
    pdf.set_font("helvetica", "B", 18)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, "Global FinCorp - Quarterly Asset Report", ln=True)
    pdf.ln(5)
    
    pdf.set_font("helvetica", "", 10)
    pdf.set_text_color(100)
    pdf.multi_cell(0, 5, "This document serves as a summary of market trends for Q1 2026. Global FinCorp has seen a 15% increase in retail lending. Note that interest rates are subject to change based on RBI guidelines. Our new car insurance policy is now live with 5% cashback on premiums.")
    pdf.ln(10)
    
    # The actual data buried in a paragraph
    pdf.set_font("helvetica", "B", 12)
    pdf.set_text_color(0)
    pdf.cell(0, 10, "Section 4.1: Individual Profile Assessment", ln=True)
    pdf.ln(2)
    
    pdf.set_font("helvetica", "", 11)
    profile_text = (
        "During the recent interview, the applicant, Vikram Aditya Singh, confirmed his current "
        "employment status. He works as a Work professional at a local tech startup, so he is a Salaried "
        "individual. His current monthly Salary is estimated at 125,000 INR. The spouse also contributed "
        "to the interview, indicating they are Married. Vikram is a University Graduate with a masters degree."
    )
    pdf.multi_cell(0, 6, profile_text)
    pdf.ln(5)
    
    # More data buried
    pdf.cell(0, 10, "Section 4.2: Funding Requirements", ln=True)
    loan_text = (
        "The client is interested in purchasing a property in the downtown region, clearly an Urban area. "
        "The Requested Amount for this transaction is 550 Lakhs (approx. 5.5 Million). The planned Period "
        "for repayment is 180 months. There are 2 dependents living in the household."
    )
    pdf.multi_cell(0, 6, loan_text)
    pdf.ln(5)
    
    # Credit Score buried in "noise"
    pdf.cell(0, 10, "Section 4.3: Financial Verification", ln=True)
    credit_text = (
        "Our digital vault has verified the applicant's CIBIL rating. The Credit Score retrieved from "
        "the bureau is 812, which indicates an Excellent standing. No defaults were found in the last 5 years."
    )
    pdf.multi_cell(0, 6, credit_text)
    pdf.ln(10)
    
    # Legal Footer Noise
    pdf.set_font("helvetica", "I", 8)
    pdf.set_text_color(150)
    pdf.multi_cell(0, 4, "Disclaimer: All information provided is for internal use only. Past performance is not indicative of future results. Please refer to document REF-992-X for insurance details. This report was generated on 2026-01-27 using Automated Intelligence Systems.")
    
    if not os.path.exists("reports"):
        os.makedirs("reports")
        
    pdf.output(filename)

if __name__ == "__main__":
    create_noisy_pdf("reports/noisy_application_test.pdf")
    print("Created 'reports/noisy_application_test.pdf' for robustness testing.")
