import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import ForceGraph2D from 'react-force-graph-2d';
import './App.css';

// --- LANDING PAGE ---
const Landing = () => {
  const navigate = useNavigate();
  return (
    <div className="hero-section">
      <div className="badge-patient" style={{display:'inline-block', marginBottom:'20px', padding:'4px 12px', background:'rgba(56,189,248,0.1)', color:'var(--accent)', borderRadius:'20px', fontSize:'0.8rem', fontWeight:700}}>CLINICAL INFORMATICS PLATFORM</div>
      <h1 className="title-gradient" style={{ fontSize: '4rem', fontWeight: 800, marginBottom:'20px' }}>
        DrugCheck AI
      </h1>
      <p className="hero-description">
        Stochastic interaction modeling across 100,000+ pharmacological entities.
        A professional diagnostic terminal for <b>precision medicine</b> and patient safety protocols.
      </p>
      <button className="glass-btn" style={{padding:'16px 40px', background:'var(--accent)', border:'none', color:'#020617', fontWeight:700, borderRadius:'100px', fontSize:'1rem'}} onClick={() => navigate('/login')}>
        ACCESS TERMINAL
      </button>
    </div>
  );
};

// --- LOGIN ---
const Login = () => {
  const navigate = useNavigate();
  return (
    <div className="hero-section">
      <h2 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Clinical Gateways</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '50px' }}>Select an authorized access level to enter the workspace.</p>
      <div style={{ display: 'flex', gap: '30px' }}>
        <div className="role-card" style={{padding:'30px', background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'20px', cursor:'pointer', width:'300px'}} onClick={() => navigate('/dashboard/patient')}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>👤</div>
          <h3 style={{margin:0}}>Patient Portal</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin:'10px 0 0 0' }}>Simple summaries and safety guides.</p>
        </div>
        <div className="role-card" style={{padding:'30px', background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'20px', cursor:'pointer', width:'300px'}} onClick={() => navigate('/dashboard/professional')}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>🏥</div>
          <h3 style={{margin:0}}>Practitioner</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin:'10px 0 0 0' }}>Advanced topology and clinical datasets.</p>
        </div>
      </div>
    </div>
  );
};

// --- DASHBOARD ---
const Dashboard = ({ role }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [masterList, setMasterList] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState([]);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });

  useEffect(() => {
    fetch("http://127.0.0.1:5000/drugs").then(res => res.json()).then(setMasterList);
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.length > 1) {
      setSuggestions(masterList.filter(d => d.toLowerCase().includes(val.toLowerCase())).slice(0, 5));
    } else setSuggestions([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim() !== "") {
      setSelected([...selected, query.trim()]);
      setQuery("");
      setSuggestions([]);
    }
  };

  const runAnalysis = async () => {
    setResults([]); 
    setGraphData({ nodes: [], links: [] });

    let pairResults = [];
    let links = [];
    for (let i = 0; i < selected.length; i++) {
      for (let j = i + 1; j < selected.length; j++) {
        const sourceId = selected[i]?.toString().toLowerCase().trim();
        const targetId = selected[j]?.toString().toLowerCase().trim();

        const res = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST", headers: {"Content-Type":"application/json"},
          body: JSON.stringify({ drug1: sourceId, drug2: targetId })
        });
        const data = await res.json();
        pairResults.push(data);

        links.push({ source: sourceId, target: targetId, severity: data.severity });
      }
    }
    setResults(pairResults);

    const nodeIds = Array.from(new Set(selected.map(d => d?.toString().toLowerCase().trim()).filter(Boolean)));

    setGraphData({ nodes: nodeIds.map(id => ({ id })), links });
    setSelected([]); 
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2 style={{color:'var(--accent)', fontWeight:800, margin:0, letterSpacing:'-1px'}}>DRUGCHECK.AI</h2>
        <p style={{color:'var(--text-muted)', fontSize:'0.8rem', marginBottom:'30px'}}>Diagnostic Unit / {role.toUpperCase()}</p>
        <div style={{position:'relative'}}>
          <input 
            className="search-field" 
            style={{width:'100%', padding:'12px', background:'#020617', border:'1px solid var(--border)', borderRadius:'8px', color:'white', fontSize:'0.9rem'}} 
            placeholder="Search or Type Molecule..." 
            value={query} 
            onChange={handleSearch} 
            onKeyDown={handleKeyDown}
          />
          {suggestions.length > 0 && (
            <div style={{position:'absolute', width:'100%', background:'var(--bg-card)', border:'1px solid var(--border)', zIndex:10, borderRadius:'8px', marginTop:'5px'}}>
              {suggestions.map(s => <div key={s} style={{padding:'10px', cursor:'pointer'}} onClick={() => {setSelected([...selected, s]); setSuggestions([]); setQuery("");}}>{s}</div>)}
            </div>
          )}
        </div>
        <div style={{marginTop:'15px', display:'flex', flexWrap:'wrap', gap:'8px'}}>
          {selected.map(d => <span key={d} style={{background:'rgba(56,189,248,0.1)', color:'var(--accent)', padding:'4px 10px', borderRadius:'6px', fontSize:'0.8rem'}}>{d}</span>)}
        </div>
        <button className="analyze-btn" style={{marginTop:'20px', width:'100%', padding:'14px', background:'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)', border:'none', borderRadius:'8px', color:'#020617', fontWeight:700, cursor:'pointer'}} onClick={runAnalysis} disabled={selected.length < 2}>Run Analysis</button>
      </aside>

      <main className="main-view" style={{flex:1, padding:'40px 60px', overflowY:'auto'}}>
        <header className="main-header">
          <h1 style={{fontSize:'2.2rem', fontWeight:800, margin:0}}>Clinical Findings</h1>
          <button className="logout-btn-top" onClick={() => navigate('/')}>Terminal Logout</button>
        </header>

        {role === "professional" && graphData.nodes.length > 0 && (
          <div style={{height:'350px', background:'#000', borderRadius:'20px', marginBottom:'40px', border:'1px solid var(--border)'}}>
             <ForceGraph2D graphData={graphData} width={700} height={300} nodeColor={() => '#38bdf8'} linkColor={l => l.severity === 'major' ? '#ef4444' : '#f59e0b'} />
          </div>
        )}

        <div className="result-grid">
          {results.map((res, i) => (
            <div key={i} className={`result-card ${res.severity}`}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <h3 style={{margin:0, fontSize:'1.4rem'}}>{res.drug1 || "Molecule"} + {res.drug2 || "Molecule"}</h3>
                <span className="severity-pill" style={{background: res.severity === 'major' ? '#ef4444' : (res.severity === 'moderate' ? '#fbbf24' : '#10b981')}}>{res.severity ? res.severity.toUpperCase() : 'UNKNOWN'} Risk</span>
              </div>
              
              <div style={{marginTop:'20px'}}>
                {role === 'patient' ? (
                  <div className="patient-output">
                    <p style={{fontSize:'1.1rem', fontWeight:600, color: '#f87171'}}>⚠️ SAFETY CAUTION</p>
                    <p style={{color:'var(--text-main)', lineHeight:'1.7', fontSize:'1.1rem', fontWeight: 500}}>
                      Potential interaction detected. For your safety, please schedule a consultation with a healthcare professional or your pharmacist to discuss these medications.
                    </p>
                    <p style={{color:'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px'}}>
                      Do not stop or change your medication dosage without direct medical supervision.
                    </p>
                  </div>
                ) : (
                  <div className="pro-output">
                    <p style={{color:'var(--accent)', fontWeight:700, letterSpacing:'1px', fontSize:'0.75rem', marginBottom:'8px'}}>PHARMACOLOGICAL MECHANISM (DATASET COLUMN 3)</p>
                    <p style={{lineHeight:'1.7', fontSize:'1rem', color:'var(--text-main)'}}>{res.clinical_description || "Detailed documentation pending clinical database review."}</p>
                    <div style={{marginTop:'15px', padding:'10px', background:'rgba(255,255,255,0.03)', borderRadius:'8px', fontSize:'0.8rem', color:'var(--text-muted)'}}>Diagnostic Confidence: Stochastic classification via Random Forest model.</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard/patient" element={<Dashboard role="patient" />} />
        <Route path="/dashboard/professional" element={<Dashboard role="professional" />} />
      </Routes>
    </Router>
  );
}