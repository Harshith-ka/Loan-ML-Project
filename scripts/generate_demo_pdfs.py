from fpdf import FPDF
import os

def create_pdf(filename, name, details):
    pdf = FPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Arial", "B", 20)
    pdf.set_text_color(99, 102, 241) # Primary Color
    pdf.cell(0, 20, "LOAN APPLICATION SUMMARY", ln=True, align="C")
    
    # Horizontal Line
    pdf.set_draw_color(226, 232, 240)
    pdf.line(10, 35, 200, 35)
    pdf.ln(10)
    
    # Content
    pdf.set_font("Arial", "B", 14)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, f"Applicant: {name}", ln=True)
    pdf.ln(5)
    
    pdf.set_font("Arial", "", 12)
    pdf.set_text_color(71, 85, 105)
    
    for key, value in details.items():
        pdf.set_font("Arial", "B", 11)
        pdf.cell(50, 8, f"{key}:", ln=0)
        pdf.set_font("Arial", "", 11)
        pdf.cell(0, 8, f"{value}", ln=1)
    
    if not os.path.exists("reports"):
        os.makedirs("reports")
        
    pdf.output(filename)

# Application 1: Strong Profile
details1 = {
    "Case ID": "LP-IND-9022",
    "Gender": "Male",
    "Married": "Yes",
    "Education": "Graduate",
    "Dependents": "1",
    "Employment": "Salaried",
    "Monthly Income": "INR 75,000",
    "Co-Applicant Income": "INR 25,000",
    "Credit History": "1",
    "Property Area": "Semiurban",
    "Requested Amount": "450",
    "Term": "240"
}
create_pdf("reports/demo_application_1.pdf", "Rahul Sharma", details1)

# Application 2: Weak Profile
details2 = {
    "Case ID": "LP-IND-4410",
    "Gender": "Female",
    "Married": "No",
    "Education": "Not Graduate",
    "Dependents": "0",
    "Employment": "Self-Employed",
    "Monthly Income": "INR 32,000",
    "Co-Applicant Income": "INR 0",
    "Credit History": "0",
    "Property Area": "Rural",
    "Requested Amount": "150",
    "Term": "120"
}
create_pdf("reports/demo_application_2.pdf", "Priya Patel", details2)

print("Demo PDFs generated successfully in 'reports/' folder.")
