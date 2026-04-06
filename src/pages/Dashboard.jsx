import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ForceGraph2D from "react-force-graph-2d";

const Dashboard = ({ role }) => {

  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [masterList, setMasterList] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState([]);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });

  // Load drug list
  useEffect(() => {
    fetch("http://127.0.0.1:5000/drugs")
      .then(res => res.json())
      .then(data => setMasterList(data));
  }, []);

  // Search drugs
  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length > 1) {
      const filtered = masterList
        .filter(d => d.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 5);

      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  // Add drug when pressing Enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && query.trim() !== "") {
      setSelected([...selected, query.trim()]);
      setQuery("");
      setSuggestions([]);
    }
  };

  // Run interaction analysis
  const runAnalysis = async () => {

    setResults([]);
    setGraphData({ nodes: [], links: [] });

    let pairResults = [];
    let links = [];

    for (let i = 0; i < selected.length; i++) {
      for (let j = i + 1; j < selected.length; j++) {

        const sourceId = selected[i].toLowerCase().trim();
        const targetId = selected[j].toLowerCase().trim();

        const res = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            drug1: sourceId,
            drug2: targetId
          })
        });

        const data = await res.json();

        pairResults.push(data);

        links.push({
          source: sourceId,
          target: targetId,
          severity: data.interaction_severity
        });
      }
    }

    setResults(pairResults);

    const nodeIds = Array.from(
      new Set(
        selected.map(d => d.toLowerCase().trim())
      )
    );

    setGraphData({
      nodes: nodeIds.map(id => ({ id })),
      links: links
    });

    setSelected([]);
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#020617", color: "white" }}>

      {/* Sidebar */}
      <aside style={{ width: "300px", padding: "25px", borderRight: "1px solid #1e293b" }}>

        <h2 style={{ color: "#38bdf8" }}>DrugCheck AI</h2>

        <input
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "20px",
            background: "#020617",
            border: "1px solid #334155",
            color: "white"
          }}
          placeholder="Search drug..."
          value={query}
          onChange={handleSearch}
          onKeyDown={handleKeyDown}
        />

        {/* Suggestions */}
        {suggestions.map(s => (
          <div
            key={s}
            style={{ padding: "8px", cursor: "pointer" }}
            onClick={() => {
              setSelected([...selected, s]);
              setSuggestions([]);
              setQuery("");
            }}
          >
            {s}
          </div>
        ))}

        {/* Selected drugs */}
        <div style={{ marginTop: "15px" }}>
          {selected.map(d => (
            <span
              key={d}
              style={{
                padding: "5px 10px",
                background: "#0ea5e9",
                marginRight: "5px",
                borderRadius: "5px",
                fontSize: "12px"
              }}
            >
              {d}
            </span>
          ))}
        </div>

        <button
          style={{
            marginTop: "20px",
            width: "100%",
            padding: "12px",
            background: "#38bdf8",
            border: "none",
            cursor: "pointer"
          }}
          disabled={selected.length < 2}
          onClick={runAnalysis}
        >
          Run Analysis
        </button>

      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: "40px" }}>

        <h1>Clinical Findings</h1>

        {/* Graph only for professional */}
        {role === "professional" && graphData.nodes.length > 0 && (

          <div style={{ height: "350px", marginBottom: "30px" }}>

            <ForceGraph2D
              graphData={graphData}
              nodeColor={() => "#38bdf8"}
              linkColor={(l) =>
                l.severity === "major"
                  ? "#ef4444"
                  : l.severity === "moderate"
                  ? "#f59e0b"
                  : "#10b981"
              }
            />

          </div>

        )}

        {/* Results */}
        {results.map((r, i) => (

          <div
            key={i}
            style={{
              background: "#0f172a",
              padding: "20px",
              borderRadius: "10px",
              marginBottom: "15px"
            }}
          >

            <h3>{r.drug1} + {r.drug2}</h3>

            <p>
              Severity: <b>{r.interaction_severity}</b>
            </p>

            {role === "professional" && (
              <p>{r.description}</p>
            )}

          </div>

        ))}

      </main>

    </div>
  );
};

export default Dashboard;