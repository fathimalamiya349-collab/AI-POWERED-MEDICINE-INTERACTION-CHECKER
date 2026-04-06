import React from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <nav className="navbar">
        <div className="logo">DRUGCHECK<span style={{color:'var(--accent)'}}>.AI</span></div>
        <button className="login-nav-btn" onClick={() => navigate("/login")} 
          style={{background:'none', border:'1px solid var(--accent)', color:'var(--accent)', padding:'8px 20px', borderRadius:'8px', cursor:'pointer'}}>
          Portal Access
        </button>
      </nav>

      <header className="hero-container">
        <div className="badge-pro" style={{display:'inline-block', marginBottom:'20px'}}>Clinical Decision Support System</div>
        <h1 className="text-gradient" style={{fontSize:'4rem', fontWeight:800}}>AI-Driven Pharmacological <br/>Risk Assessment</h1>
        <p style={{color:'var(--text-muted)', maxWidth:'700px', margin:'20px auto', fontSize:'1.2rem'}}>
          Analyzing over 100,000+ drug interactions using Random Forest Classification to ensure patient safety and clinical precision.
        </p>
        <button onClick={() => navigate("/login")} 
          style={{background:'var(--accent)', color:'#020617', padding:'18px 40px', border:'none', borderRadius:'12px', fontSize:'1.1rem', fontWeight:700, cursor:'pointer'}}>
          Enter Diagnostic Terminal
        </button>
      </header>
    </div>
  );
}