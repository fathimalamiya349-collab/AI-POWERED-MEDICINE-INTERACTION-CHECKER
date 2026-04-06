import React from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const roles = [
    { title: "Patient Portal", desc: "Check personal medications and safety summaries.", path: "/patient-dashboard", icon: "👤" },
    { title: "Medical Practitioner", desc: "Advanced topology, clinical datasets, and risk modeling.", path: "/pro-dashboard", icon: "🏥" }
  ];

  return (
    <div className="login-page">
      <div className="hero-container" style={{paddingBottom:'40px'}}>
        <h2>Workstation Authentication</h2>
        <p style={{color:'var(--text-muted)'}}>Select authorized access level</p>
      </div>

      <div style={{maxWidth:'600px', margin:'0 auto', padding:'0 20px'}}>
        {roles.map((r, i) => (
          <div key={i} className="glass-card" onClick={() => navigate(r.path)} 
            style={{display:'flex', alignItems:'center', marginBottom:'20px', cursor:'pointer', transition:'0.3s'}}>
            <span style={{fontSize:'2.5rem', marginRight:'20px'}}>{r.icon}</span>
            <div style={{textAlign:'left'}}>
              <h4 style={{margin:0}}>{r.title}</h4>
              <p style={{margin:0, color:'var(--text-muted)', fontSize:'0.9rem'}}>{r.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}