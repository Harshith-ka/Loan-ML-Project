import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FilePlus, History as HistoryIcon,
  Calculator, UploadCloud, CheckCircle, XCircle,
  ShieldCheck, Activity, TrendingUp, ChevronLeft, ChevronRight,
  User, Wallet, Briefcase, Info, FileText, IndianRupee, PieChart
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [step, setStep] = useState(1);
  const [predictMode, setPredictMode] = useState('choice'); // choice, manual, pdf
  const [formData, setFormData] = useState({
    Loan_ID: 'LP' + Math.floor(Math.random() * 900000 + 100000),
    Gender: 'Male', Married: 'Yes', Dependents: '0', Education: 'Graduate',
    Self_Employed: 'No', ApplicantIncome: 50000, CoapplicantIncome: 0,
    LoanAmount: 150, Loan_Amount_Term: 360, Credit_Score: 750, Property_Area: 'Urban',
  });

  const [emiData, setEmiData] = useState({ amount: 1000000, rate: 8.5, tenure: 120 });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastPrediction, setLastPrediction] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('loan_history_v7');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveHistory = (prediction, input) => {
    const entry = { id: Date.now(), date: new Date().toLocaleString(), input, prediction };
    const newHistory = [entry, ...history].slice(0, 50);
    setHistory(newHistory);
    localStorage.setItem('loan_history_v7', JSON.stringify(newHistory));
  };

  const downloadPDFReport = () => {
    try {
      if (!lastPrediction) return;
      const doc = new jsPDF();

      // Use the input data that was actually used for the prediction
      const displayData = lastPrediction.input_data || formData;
      const caseId = displayData.Loan_ID || formData.Loan_ID;

      // Header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("LOANINSIGHT ASSESSMENT REPORT", 20, 25);

      // Body Sections
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.text("1. Application Summary", 20, 55);

      const summaryData = [
        ["Case ID", caseId],
        ["Report Date", new Date().toLocaleString()],
        ["Status", lastPrediction.loan_status.toUpperCase()],
        ["Approval Confidence", `${(lastPrediction.approval_probability * 100).toFixed(1)}%`]
      ];

      autoTable(doc, {
        startY: 60,
        body: summaryData,
        theme: 'striped',
        styles: { fontSize: 10 }
      });

      doc.setFontSize(14);
      doc.text("2. Financial Profile", 20, doc.lastAutoTable.finalY + 15);

      const profileData = [
        ["Income (Self)", `INR ${Number(displayData.ApplicantIncome || 0).toLocaleString()}`],
        ["Income (Co-App)", `INR ${Number(displayData.CoapplicantIncome || 0).toLocaleString()}`],
        ["Requested Amt", `INR ${((displayData.LoanAmount || 0) * 100000).toLocaleString()}`],
        ["Credit Score", displayData.Credit_Score || "N/A"],
        ["Credit Status", (displayData.Credit_History === 1.0 || (displayData.Credit_Score >= 700)) ? "Good Standing" : "Issues Recorded"],
        ["Asset Location", displayData.Property_Area || "Unknown"]
      ];

      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        head: [["Category", "Details"]],
        body: profileData,
        theme: 'grid'
      });

      // Reasoning (SHAP)
      if (lastPrediction.shap_contributions) {
        doc.setFontSize(14);
        doc.text("3. AI Decision Reasoning", 20, doc.lastAutoTable.finalY + 15);

        const shapData = Object.entries(lastPrediction.shap_contributions)
          .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
          .slice(0, 6)
          .map(([k, v]) => [
            k.replace(/_/g, ' '),
            (Math.abs(v) * 100).toFixed(2) + "%",
            v > 0 ? "Positive Impact" : "Negative Impact"
          ]);

        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 20,
          head: [["Feature", "Impact Score", "Effect"]],
          body: shapData,
          theme: 'plain'
        });
      }

      // Recommendations
      doc.setFontSize(14);
      doc.text("Recommendation Note", 20, doc.lastAutoTable.finalY + 15);
      doc.setFontSize(10);
      const splitRec = doc.splitTextToSize(lastPrediction.recommendation || "No recommendation available.", 170);
      doc.text(splitRec, 20, doc.lastAutoTable.finalY + 25);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("Confidential. Powered by LOANINSIGHT PRO Artificial Intelligence Engine.", 20, 280);

      doc.save(`Assessment_${caseId}.pdf`);
    } catch (err) {
      console.error("PDF Export Error:", err);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/predict`, formData);
      setLastPrediction(response.data);
      if (response.data.input_data) setFormData(response.data.input_data);
      saveHistory(response.data, formData);
      setActiveTab('prediction_result');
    } catch (err) {
      setError("AI Engine Offline. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const uploadData = new FormData();
    uploadData.append('file', file);
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/predict-pdf`, uploadData);
      setLastPrediction(response.data);
      if (response.data.input_data) setFormData(response.data.input_data);
      saveHistory(response.data, { filename: file.name, type: 'PDF Scan', ...response.data.input_data });
      setActiveTab('prediction_result');
    } catch (err) {
      setError("PDF Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const calculateEMI = () => {
    const P = emiData.amount;
    const R = (emiData.rate / 12) / 100;
    const N = emiData.tenure;
    const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    return { emi: Math.round(emi), totalInterest: Math.round((emi * N) - P) };
  };

  const renderOverview = () => {
    const total = history.length;
    const approved = history.filter(h => h.prediction.loan_status === 'Approved').length;
    const avgRisk = total > 0 ? (history.reduce((a, c) => a + c.prediction.risk_score, 0) / total).toFixed(1) : 0;

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Total Assessments</div>
            <div className="value">{total}</div>
          </div>
          <div className="stat-card">
            <div className="label">Success Rate</div>
            <div className="value" style={{ color: 'var(--success)' }}>{total > 0 ? ((approved / total) * 100).toFixed(0) : 0}%</div>
          </div>
          <div className="stat-card">
            <div className="label">Avg Risk Score</div>
            <div className="value" style={{ color: 'var(--primary-light)' }}>{avgRisk}</div>
          </div>
        </div>
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3><Activity size={24} style={{ color: 'var(--primary)', marginRight: '10px' }} /> System Throughput</h3>
            <div className="badge badge-approved">LIVE MONITORING</div>
          </div>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px', paddingBottom: '1rem' }}>
            {history.slice(0, 30).map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h.prediction.approval_probability * 100}%` }}
                style={{
                  flex: 1,
                  background: h.prediction.loan_status === 'Approved' ? 'var(--success)' : 'var(--error)',
                  borderRadius: '6px 6px 0 0',
                  opacity: 0.8
                }}
              />
            ))}
            {history.length === 0 && <div style={{ width: '100%', textAlign: 'center', color: 'var(--text-muted)' }}>No analysis history available.</div>}
          </div>
        </div>
      </motion.div>
    );
  };

  const renderPredictChoice = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', maxWidth: '1000px', margin: '4rem auto' }}>
      <motion.div whileHover={{ y: -10 }} className="glass-panel choice-card" onClick={() => setPredictMode('manual')} style={{ cursor: 'pointer' }}>
        <FilePlus size={50} color="var(--primary)" style={{ marginBottom: '2rem' }} />
        <h3>Manual Application</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>Submit a complete financial profile for in-depth AI reasoning.</p>
      </motion.div>
      <motion.div whileHover={{ y: -10 }} className="glass-panel choice-card" onClick={() => setPredictMode('pdf')} style={{ cursor: 'pointer' }}>
        <UploadCloud size={50} color="var(--success)" style={{ marginBottom: '2rem' }} />
        <h3>AI Document Scan</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>Instant scanning and feature identification from PDF loan documents.</p>
      </motion.div>
    </div>
  );

  const renderManualForm = () => (
    <div className="glass-panel" style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5rem' }}>
        <button className="btn-primary btn-prev" onClick={() => setPredictMode('choice')}><ChevronLeft size={18} /> BACK</button>
        <div className="step-indicator" style={{ flex: 1, margin: '0 4rem', marginBottom: 0 }}>
          <div className={`step-dot ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>1</div>
          <div className={`step-dot ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>2</div>
          <div className={`step-dot ${step >= 3 ? 'active' : ''} ${step > 3 ? 'completed' : ''}`}>3</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="form-grid">
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Loan Application ID</label><input type="text" placeholder="e.g. LP005128" value={formData.Loan_ID} onChange={e => setFormData({ ...formData, Loan_ID: e.target.value })} /></div>
            <div className="input-group"><label>Gender</label><select value={formData.Gender} onChange={e => setFormData({ ...formData, Gender: e.target.value })}><option>Male</option><option>Female</option></select></div>
            <div className="input-group"><label>Married</label><select value={formData.Married} onChange={e => setFormData({ ...formData, Married: e.target.value })}><option>Yes</option><option>No</option></select></div>
            <div className="input-group"><label>Education</label><select value={formData.Education} onChange={e => setFormData({ ...formData, Education: e.target.value })}><option>Graduate</option><option>Not Graduate</option></select></div>
            <div className="input-group"><label>Dependents</label><select value={formData.Dependents} onChange={e => setFormData({ ...formData, Dependents: e.target.value })}><option>0</option><option>1</option><option>2</option><option>3+</option></select></div>
          </motion.div>
        )}
        {step === 2 && (
          <motion.div key="step2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="form-grid">
            <div className="input-group"><label>Monthly Income (₹)</label><input type="number" value={formData.ApplicantIncome} onChange={e => setFormData({ ...formData, ApplicantIncome: Number(e.target.value) })} /></div>
            <div className="input-group"><label>Co-Applicant Income (₹)</label><input type="number" value={formData.CoapplicantIncome} onChange={e => setFormData({ ...formData, CoapplicantIncome: Number(e.target.value) })} /></div>
            <div className="input-group">
              <label>Employment Type</label>
              <select value={formData.Self_Employed} onChange={e => setFormData({ ...formData, Self_Employed: e.target.value })}>
                <option value="No">Salaried Employee</option>
                <option value="Yes">Self-Employed / Business</option>
              </select>
            </div>
            <div className="input-group">
              <label>CIBIL / Credit Score (300-900)</label>
              <input type="number" min="300" max="900" value={formData.Credit_Score || 750} onChange={e => setFormData({ ...formData, Credit_Score: Number(e.target.value) })} />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '5px' }}>Score ≥ 700 is considered good standing.</p>
            </div>
          </motion.div>
        )}
        {step === 3 && (
          <motion.div key="step3" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="form-grid">
            <div className="input-group"><label>Req. Loan Amount (₹ Lakhs Approx)</label><input type="number" value={formData.LoanAmount} onChange={e => setFormData({ ...formData, LoanAmount: Number(e.target.value) })} /></div>
            <div className="input-group"><label>Tenure (Months)</label><input type="number" value={formData.Loan_Amount_Term} onChange={e => setFormData({ ...formData, Loan_Amount_Term: Number(e.target.value) })} /></div>
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Asset Location</label><select value={formData.Property_Area} onChange={e => setFormData({ ...formData, Property_Area: e.target.value })}><option>Urban</option><option>Semiurban</option><option>Rural</option></select></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="btn-group" style={{ marginTop: '5rem', display: 'flex', gap: '2rem' }}>
        {step > 1 && <button className="btn-primary btn-prev" style={{ flex: 1 }} onClick={() => setStep(s => s - 1)}><ChevronLeft size={20} /> PREVIOUS</button>}
        {step < 3 ? (
          <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(s => s + 1)}>CONTINUE <ChevronRight size={20} /></button>
        ) : (
          <button className="btn-primary" style={{ flex: 2 }} onClick={handlePredict} disabled={loading}>{loading ? "AI PROCESSING..." : "EXECUTE ANALYSIS"}</button>
        )}
      </div>
    </div>
  );

  const renderEMI = () => {
    const stats = calculateEMI();
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        <div className="glass-panel">
          <h3><Calculator size={24} style={{ color: 'var(--primary)', marginRight: '10px' }} /> Repayment Estimator</h3>
          <div style={{ marginTop: '3rem' }}>
            <div className="input-group" style={{ marginBottom: '3rem' }}>
              <label>Principal Amount (₹)</label>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <input type="range" min="100000" max="10000000" step="50000" value={emiData.amount} onChange={e => setEmiData({ ...emiData, amount: Number(e.target.value) })} style={{ flex: 1 }} />
                <input type="number" value={emiData.amount} onChange={e => setEmiData({ ...emiData, amount: Number(e.target.value) })} style={{ width: '150px', background: 'var(--glass)' }} />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '3rem' }}>
              <label>Interest Rate (% p.a)</label>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <input type="range" min="5" max="25" step="0.1" value={emiData.rate} onChange={e => setEmiData({ ...emiData, rate: Number(e.target.value) })} style={{ flex: 1 }} />
                <input type="number" step="0.1" value={emiData.rate} onChange={e => setEmiData({ ...emiData, rate: Number(e.target.value) })} style={{ width: '100px', background: 'var(--glass)' }} />
              </div>
            </div>

            <div className="input-group">
              <label>Duration (Months)</label>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <input type="range" min="12" max="360" step="12" value={emiData.tenure} onChange={e => setEmiData({ ...emiData, tenure: Number(e.target.value) })} style={{ flex: 1 }} />
                <input type="number" value={emiData.tenure} onChange={e => setEmiData({ ...emiData, tenure: Number(e.target.value) })} style={{ width: '100px', background: 'var(--glass)' }} />
              </div>
            </div>
          </div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', background: 'rgba(99,102,241,0.02)' }}>
          <div style={{ width: '240px', height: '240px', borderRadius: '50%', border: '10px solid var(--primary)', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>MONTHLY EMI</div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900 }}>₹{stats.emi.toLocaleString('en-IN')}</div>
          </div>
          <div style={{ marginTop: '4rem', display: 'grid', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.25rem', background: 'var(--glass)', borderRadius: '1rem' }}><span>Total Interest</span><strong>₹{stats.totalInterest.toLocaleString('en-IN')}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.25rem', background: 'var(--glass)', borderRadius: '1rem' }}><span>Total Repayment</span><strong>₹{(stats.totalInterest + emiData.amount).toLocaleString('en-IN')}</strong></div>
          </div>
        </div>
      </div>
    );
  };

  const renderResult = () => {
    if (!lastPrediction) return null;
    const isApproved = lastPrediction.loan_status === 'Approved';
    const prob = (lastPrediction.approval_probability * 100).toFixed(0);
    const risk = lastPrediction.risk_score < 30 ? 'LOW' : lastPrediction.risk_score < 65 ? 'MEDIUM' : 'HIGH';

    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '3rem' }}>
        <div className="glass-panel">
          <div className="risk-meter-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '240px', height: '240px' }}>
              <svg width="240" height="240" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--glass-border)" strokeWidth="6" />
                <motion.circle cx="50" cy="50" r="45" fill="none" stroke={isApproved ? "var(--success)" : "var(--error)"} strokeWidth="8" strokeDasharray="283" initial={{ strokeDashoffset: 283 }} animate={{ strokeDashoffset: 283 - (283 * prob / 100) }} transition={{ duration: 1.5 }} strokeLinecap="round" />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <div style={{ fontSize: '3.5rem', fontWeight: 900 }}>{prob}%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI CONFIDENCE</div>
              </div>
            </div>
            <h2 style={{ marginTop: '3rem', color: isApproved ? 'var(--success)' : 'var(--error)' }}>APPLICATION {lastPrediction.loan_status.toUpperCase()}</h2>
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <TrendingUp size={20} color="var(--primary)" /> AI REASONING BREAKDOWN (SHAP)
            </h4>
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {lastPrediction.shap_contributions && Object.entries(lastPrediction.shap_contributions)
                .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
                .slice(0, 5)
                .map(([key, val]) => (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{key.replace(/_/g, ' ')}</span>
                      <span style={{ color: val > 0 ? 'var(--success)' : 'var(--error)' }}>
                        {val > 0 ? 'Positive Contribution' : 'Risk Factor'}
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--glass)', borderRadius: '10px', overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(Math.abs(val) * 200, 100)}%` }} style={{ height: '100%', background: val > 0 ? 'var(--success)' : 'var(--error)' }} />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '2.5rem' }}><ShieldCheck size={28} color="var(--primary)" /> DECISION ENGINE</h3>
          <div style={{ flex: 1 }}>
            <div style={{ padding: '1.5rem', background: 'var(--bg-dark)', borderRadius: '1rem', lineHeight: '1.8', fontSize: '1.1rem', borderLeft: '5px solid var(--primary)', marginBottom: '2.5rem' }}>
              {lastPrediction.recommendation}
            </div>
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}><span style={{ color: 'var(--text-muted)' }}>Assessed Risk Level</span><strong style={{ color: risk === 'LOW' ? 'var(--success)' : 'var(--error)' }}>{risk}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}><span style={{ color: 'var(--text-muted)' }}>Credit Standing</span><strong>{formData.Credit_History === 1 ? 'Excellent' : 'Sub-Standarded'}</strong></div>
            </div>
          </div>

          <div style={{ marginTop: '3rem', display: 'grid', gap: '1.25rem' }}>
            <button className="btn-primary" onClick={downloadPDFReport} style={{ boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)' }}>
              <FileText size={20} /> DOWNLOAD Branded PDF REPORT
            </button>
            <button className="btn-primary btn-prev" onClick={() => { setActiveTab('predict'); setPredictMode('choice'); setStep(1); }}>
              <ChevronLeft size={20} /> ANALYZE NEW CASE
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-wrapper">
      <aside className="sidebar">
        <div className="logo"><ShieldCheck size={32} /> LOANINSIGHT</div>
        <nav className="nav-links">
          <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}><LayoutDashboard size={22} /> DASHBOARD</div>
          <div className={`nav-item ${activeTab === 'predict' ? 'active' : ''}`} onClick={() => { setActiveTab('predict'); setPredictMode('choice'); setStep(1); }}><PieChart size={22} /> APPLICATIONS</div>
          <div className={`nav-item ${activeTab === 'emi' ? 'active' : ''}`} onClick={() => setActiveTab('emi')}><Calculator size={22} /> CALCULATOR</div>
          <div className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}><HistoryIcon size={22} /> AUDIT LOGS</div>
        </nav>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2>{activeTab.toUpperCase()}</h2>
              <p>AI-Powered Risk Mitigation System</p>
            </div>
            <div className="glass-panel" style={{ padding: '0.6rem 1.2rem', margin: 0, borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.9rem' }}>
              <IndianRupee size={18} color="var(--primary-light)" /> <strong>INR REAL-TIME</strong>
            </div>
          </div>
        </header>

        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'predict' && (
          <div>
            {predictMode === 'choice' && renderPredictChoice()}
            {predictMode === 'manual' && renderManualForm()}
            {predictMode === 'pdf' && (
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}>
                <button className="btn-primary btn-prev" style={{ marginBottom: '3rem' }} onClick={() => setPredictMode('choice')}><ChevronLeft size={18} /> BACK</button>
                <div className="choice-card" onClick={() => document.getElementById('pdf-v7').click()} style={{ cursor: 'pointer', border: '2px dashed var(--glass-border)' }}>
                  <UploadCloud size={60} color="var(--success)" style={{ marginBottom: '2rem' }} />
                  <h3>DRIVE-IN AI PDF SCAN</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Upload banking documents to extract income, property and credit data.</p>
                  <input type="file" id="pdf-v7" hidden onChange={handleFileUpload} />
                </div>
                {loading && <div style={{ marginTop: '3rem' }}><Activity className="loading-spinner" size={18} /> Scanning Document...</div>}
              </motion.div>
            )}
          </div>
        )}
        {activeTab === 'emi' && renderEMI()}
        {activeTab === 'prediction_result' && renderResult()}
        {activeTab === 'history' && (
          <div className="glass-panel">
            <table className="data-table">
              <thead><tr><th>DATE</th><th>METHOD</th><th>LOAN ID</th><th>STATUS</th><th>AI CONFIDENCE</th></tr></thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td>{h.date.split(',')[0]}</td>
                    <td>{h.input.type || 'MANUAL'}</td>
                    <td>{h.input.Loan_ID || 'LP-924'}</td>
                    <td><span className={`badge ${h.prediction.loan_status === 'Approved' ? 'badge-approved' : 'badge-rejected'}`}>{h.prediction.loan_status}</span></td>
                    <td>{(h.prediction.approval_probability * 100).toFixed(1)}%</td>
                  </tr>
                ))}
                {history.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No history recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
