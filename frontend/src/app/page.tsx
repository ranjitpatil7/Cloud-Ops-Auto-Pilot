"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { UploadCloud, Activity, FileText, Download, AlertCircle, CheckCircle, Server, Shield, FileJson, Terminal, Cpu, LogOut, Database, PieChart as PieChartIcon, Zap, Check } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const DashboardCharts = ({ findings }: { findings: any[] }) => {
  const numFindings = findings.length;
  const healthScore = Math.max(0, 100 - (numFindings * 5));

  let securityRisks = 0;
  let costOpportunities = 0;

  findings.forEach(f => {
    const text = (f.details || f.recommendation || f.finding || "").toLowerCase();
    if (text.includes("cost") || text.includes("save") || text.includes("unused") || text.includes("idle")) {
      costOpportunities++;
    } else {
      securityRisks++;
    }
  });

  const pieData = [
    { name: 'Security Risks', value: securityRisks },
    { name: 'Cost Opportunities', value: costOpportunities }
  ];

  const COLORS = ['#f43f5e', '#10b981'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div className="bg-black/20 p-6 rounded-xl border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
          <Activity className="w-4 h-4 mr-2" /> System Health Score
        </h3>
        <div className="relative flex items-center justify-center w-32 h-32">
          <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
            <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
            <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="339" strokeDashoffset={339 - (339 * healthScore) / 100} className={healthScore > 80 ? "text-emerald-500" : healthScore > 50 ? "text-amber-500" : "text-rose-500"} style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
          </svg>
          <span className={`absolute text-3xl font-bold ${healthScore > 80 ? "text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" : healthScore > 50 ? "text-amber-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" : "text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]"}`}>
            {healthScore}
          </span>
        </div>
        <p className="mt-4 text-xs text-slate-500 bg-white/5 px-3 py-1 rounded-full">{numFindings} findings detected</p>
      </div>

      <div className="bg-black/20 p-6 rounded-xl border border-white/5 flex flex-col items-center relative overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
         <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
           <PieChartIcon className="w-4 h-4 mr-2" /> Findings Distribution
         </h3>
         <div className="w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ filter: 'drop-shadow(0px 0px 5px rgba(0,0,0,0.3))' }} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                  itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}/>
              </PieChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [inventory, setInventory] = useState<string>("");
  const [policies, setPolicies] = useState<string>("");
  const [template, setTemplate] = useState<string>("");
  const [statusFeed, setStatusFeed] = useState<string[]>([]);
  const [auditResult, setAuditResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [remediatingId, setRemediatingId] = useState<string | null>(null);

  useEffect(() => {
    // Check if the mock cookie is present
    if (document.cookie.includes('mock_auth=true')) {
      setUser({ email: "operative@cloudops.net" });
    }
  }, []);

  const handleSignOut = () => {
    document.cookie = "mock_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    window.location.href = "/login";
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setter(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleRunAudit = async () => {
    if (!inventory || !policies || !template) {
      setError("Please upload all three required JSON files to initiate sequence.");
      return;
    }

    setLoading(true);
    setError(null);
    setAuditResult(null);
    setStatusFeed([
      "[SYSTEM] Initializing Multi-Agent Cyber Security Protocol...",
      "[AGENT] Cost Auditor coming online...",
      "[AGENT] Security Guard bypassing firewalls for deep analysis...",
      "[AGENT] Reporter aggregating tactical findings..."
    ]);

    try {
      const payload = {
        inventory_data: JSON.parse(inventory),
        security_policies: JSON.parse(policies)
      };

      const response = await axios.post("http://localhost:8000/api/audit", payload);
      
      setStatusFeed(prev => [...prev, "[SYSTEM] Audit sequence completed successfully."]);
      setAuditResult(response.data.report);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "A critical error occurred during the audit sequence.");
      setStatusFeed(prev => [...prev, "[ERROR] Audit sequence failed or was aborted."]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!auditResult) return;
    
    let parsed: any;
    try {
      let cleanedResult = auditResult;
      if (typeof auditResult === 'string') {
          cleanedResult = auditResult.replace(/```json\n?/g, '').replace(/```\n?/g, '');
          parsed = JSON.parse(cleanedResult);
      } else {
          parsed = auditResult;
      }
    } catch {
      parsed = { summary: "Could not parse JSON", findings: [] };
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Cloud-Ops Auto-Pilot: AI Audit Report", 14, 22);
    
    doc.setFontSize(12);
    doc.text("Generated by Llama 3.3 Multi-Agent System", 14, 32);

    const findings = parsed.findings || (parsed.report && parsed.report.findings) || [];
    
    if (findings.length > 0) {
      const tableData = findings.map((f: any) => [
        f.resource_id || f.id || 'N/A',
        f.status || 'failed',
        f.severity || f.risk_level || 'N/A',
        f.details || f.recommendation || JSON.stringify(f)
      ]);
      
      autoTable(doc, {
        startY: 40,
        head: [['Resource ID', 'Status', 'Severity', 'Details']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235] }
      });
    } else {
      doc.text("No structured findings were returned by the AI agents.", 14, 45);
    }

    const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY : 50;
    
    if (parsed.summary) {
        doc.setFontSize(14);
        doc.text("Summary:", 14, finalY + 15);
        doc.setFontSize(10);
        const splitSummary = doc.splitTextToSize(parsed.summary, 180);
        doc.text(splitSummary, 14, finalY + 25);
    }
    
    doc.save("audit-report.pdf");
  };

  const handleSaveToHistory = async () => {
    if (!auditResult || !user) return;
    
    setSaveStatus("Saving...");
    
    // Simulate DB save
    setTimeout(() => {
      setSaveStatus("Saved successfully!");
      setTimeout(() => setSaveStatus(null), 3000);
    }, 1000);
  };

  const handleRemediate = async (resourceId: string) => {
    setRemediatingId(resourceId);
    try {
      const response = await axios.post("http://localhost:8000/api/remediate", { resource_id: resourceId });
      setStatusFeed(prev => [...prev, `[SYSTEM] ${response.data.message}`]);
      setToastMsg(response.data.message);
    } catch (err: any) {
      setToastMsg("Remediation failed.");
      setStatusFeed(prev => [...prev, `[ERROR] Failed to remediate ${resourceId}.`]);
    } finally {
      setRemediatingId(null);
      setTimeout(() => setToastMsg(null), 4000);
    }
  };

  const renderResults = (result: any) => {
    let parsed: any;
    try {
      let cleanedResult = result;
      if (typeof result === 'string') {
          cleanedResult = result.replace(/```json\n?/g, '').replace(/```\n?/g, '');
          parsed = JSON.parse(cleanedResult);
      } else {
          parsed = result;
      }
    } catch {
      return <pre className="text-sm font-mono whitespace-pre-wrap text-cyan-400">{result}</pre>;
    }

    const findings = parsed.findings || (parsed.report && parsed.report.findings) || [];
    
    if (findings.length > 0) {
      return (
        <div className="overflow-x-auto">
          <DashboardCharts findings={findings} />
          <table className="min-w-full divide-y divide-white/10 mt-4">
            <thead className="bg-white/5 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-cyan-300 uppercase tracking-widest border-b border-cyan-500/30">Resource ID</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-cyan-300 uppercase tracking-widest border-b border-cyan-500/30">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-cyan-300 uppercase tracking-widest border-b border-cyan-500/30">Severity / Risk</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-cyan-300 uppercase tracking-widest border-b border-cyan-500/30">Details</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-cyan-300 uppercase tracking-widest border-b border-cyan-500/30">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {findings.map((f: any, idx: number) => {
                const rId = f.resource_id || f.id || 'N/A';
                return (
                <tr key={idx} className="hover:bg-white/5 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">{rId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-md border ${f.status === 'passed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]'}`}>
                      {f.status || 'failed'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-400 capitalize font-medium">{f.severity || f.risk_level || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{f.details || f.recommendation || JSON.stringify(f)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button 
                      onClick={() => handleRemediate(rId)}
                      disabled={rId === 'N/A' || remediatingId === rId}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center mx-auto ${rId === 'N/A' ? 'bg-white/5 text-slate-500 cursor-not-allowed' : remediatingId === rId ? 'bg-indigo-500/50 text-white cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)] hover:shadow-[0_0_15px_rgba(99,102,241,0.6)]'}`}
                    >
                      {remediatingId === rId ? <Activity className="w-3 h-3 mr-1 animate-spin" /> : <Zap className="w-3 h-3 mr-1" />}
                      {remediatingId === rId ? 'Fixing...' : 'Remediate'}
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
          
          <div className="mt-8 border-t border-white/10 pt-6">
             <h3 className="font-semibold text-indigo-400 mb-3 flex items-center"><FileJson className="w-4 h-4 mr-2" /> Raw Telemetry Data</h3>
             <pre className="text-xs font-mono whitespace-pre-wrap text-emerald-400 bg-black/40 p-5 rounded-lg border border-white/5 shadow-inner">{JSON.stringify(parsed, null, 2)}</pre>
          </div>
        </div>
      );
    }
    
    return <pre className="text-sm font-mono whitespace-pre-wrap text-cyan-400">{JSON.stringify(parsed, null, 2)}</pre>;
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-200 font-sans selection:bg-cyan-500/30 relative">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
          <div className="bg-emerald-500/10 backdrop-blur-xl border border-emerald-500/30 p-4 rounded-xl shadow-[0_0_30px_rgba(16,185,129,0.2)] flex items-center space-x-3">
            <div className="bg-emerald-500/20 p-2 rounded-full">
              <Check className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm font-medium text-emerald-300">{toastMsg}</p>
          </div>
        </div>
      )}

      <header className="bg-black/20 backdrop-blur-xl border-b border-white/10 p-5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 group">
            <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.4)] group-hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] transition-all duration-300">
              <Cpu className="w-7 h-7 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Cloud-Ops Auto-Pilot</h1>
          </div>
          <div className="flex items-center space-x-4">
            {user && <span className="text-sm text-slate-400 hidden sm:inline-block">{user.email}</span>}
            <span className="bg-cyan-500/10 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)] uppercase">Enterprise Edition</span>
            <button onClick={handleSignOut} className="text-slate-400 hover:text-white transition-colors p-2" title="Sign Out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 xl:grid-cols-3 gap-8 mt-6">
        {/* Left Column: Uploads & Actions */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-white/5 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-white/10 relative overflow-hidden group hover:border-white/20 transition-all duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            <h2 className="text-lg font-semibold mb-6 flex items-center text-slate-100">
              <UploadCloud className="w-5 h-5 mr-3 text-cyan-400" />
              Upload Data Modules
            </h2>
            
            <div className="space-y-5 relative z-10">
              <div className="group/input">
                <label className="text-sm font-medium text-slate-300 mb-2 flex items-center">
                  <Server className="w-4 h-4 mr-2 text-indigo-400"/> Infrastructure Inventory
                </label>
                <input type="file" accept=".json" onChange={(e) => handleFileUpload(e, setInventory)} className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-white/10 file:text-cyan-400 hover:file:bg-white/20 cursor-pointer border border-white/10 rounded-lg bg-black/20 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all" />
              </div>

              <div className="group/input">
                <label className="text-sm font-medium text-slate-300 mb-2 flex items-center">
                  <Shield className="w-4 h-4 mr-2 text-indigo-400"/> Security Policies
                </label>
                <input type="file" accept=".json" onChange={(e) => handleFileUpload(e, setPolicies)} className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-white/10 file:text-cyan-400 hover:file:bg-white/20 cursor-pointer border border-white/10 rounded-lg bg-black/20 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all" />
              </div>

              <div className="group/input">
                <label className="text-sm font-medium text-slate-300 mb-2 flex items-center">
                  <FileJson className="w-4 h-4 mr-2 text-indigo-400"/> Audit Report Template
                </label>
                <input type="file" accept=".json" onChange={(e) => handleFileUpload(e, setTemplate)} className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-white/10 file:text-cyan-400 hover:file:bg-white/20 cursor-pointer border border-white/10 rounded-lg bg-black/20 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all" />
              </div>
            </div>

            <button 
              onClick={handleRunAudit}
              disabled={loading}
              className={`mt-8 w-full py-4 px-4 border rounded-xl text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 flex justify-center items-center relative overflow-hidden ${loading ? 'bg-indigo-600/50 border-indigo-500/30 cursor-not-allowed' : 'bg-indigo-600 border-indigo-400 hover:bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)] hover:shadow-[0_0_30px_rgba(99,102,241,0.7)] hover:-translate-y-0.5'}`}
            >
              {loading && <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgogIDxwYXRoIGQ9Ik0wIDBMOCA4TThfMEwwXzgiIHN0cm9rZT0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] opacity-20"></div>}
              {loading ? (
                <><Activity className="animate-spin w-5 h-5 mr-3" /> Executing Audit...</>
              ) : (
                'Run AI Audit'
              )}
            </button>

            {error && (
              <div className="mt-5 p-4 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-lg flex items-start text-sm backdrop-blur-sm shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5 text-rose-500" />
                <p className="leading-relaxed">{error}</p>
              </div>
            )}
          </div>

          <div className="bg-white/5 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-white/10 overflow-hidden relative">
            <h2 className="text-lg font-semibold mb-4 flex items-center text-slate-100">
              <Terminal className="w-5 h-5 mr-3 text-cyan-400" />
              Live Audit Feed
            </h2>
            <div className="scanline bg-black/60 p-5 rounded-lg h-56 overflow-y-auto font-mono text-xs shadow-inner border border-white/5">
              {statusFeed.length === 0 ? (
                <span className="text-slate-500 animate-pulse">System idle. Awaiting command...</span>
              ) : (
                <ul className="space-y-3">
                  {statusFeed.map((msg, idx) => (
                    <li key={idx} className={`flex items-start ${msg.includes('[ERROR]') ? 'text-rose-400' : msg.includes('[SYSTEM]') ? 'text-cyan-400' : 'text-emerald-400'}`}>
                      <span className="text-slate-600 mr-3 select-none">{'>'}</span> 
                      <span className="leading-relaxed">{msg}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white/5 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-white/10 min-h-[600px] flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
            <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-5 relative z-10">
               <h2 className="text-2xl font-bold flex items-center text-slate-100">
                <FileText className="w-7 h-7 mr-3 text-cyan-400" />
                Audit Report
              </h2>
              <div className="flex items-center space-x-3">
                {saveStatus && <span className="text-sm text-emerald-400 font-medium mr-2">{saveStatus}</span>}
                <button 
                  onClick={handleSaveToHistory}
                  disabled={!auditResult}
                  className={`py-2.5 px-4 rounded-lg shadow-sm text-sm font-bold uppercase tracking-wider flex items-center transition-all duration-300 ${!auditResult ? 'border border-white/10 text-slate-500 bg-white/5 cursor-not-allowed' : 'border border-indigo-500/50 text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:-translate-y-0.5'}`}
                >
                  <Database className="w-4 h-4 mr-2" />
                  Save to DB
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={!auditResult}
                  className={`py-2.5 px-4 rounded-lg shadow-sm text-sm font-bold uppercase tracking-wider flex items-center transition-all duration-300 ${!auditResult ? 'border border-white/10 text-slate-500 bg-white/5 cursor-not-allowed' : 'border border-cyan-500/50 text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:-translate-y-0.5'}`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </button>
              </div>
            </div>
            
            {auditResult ? (
              <div className="flex-1 rounded-xl relative z-10">
                 {renderResults(auditResult)}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-white/10 rounded-xl bg-black/20 relative z-10">
                <div className="p-4 bg-white/5 rounded-full mb-5 border border-white/5 shadow-[0_0_20px_rgba(255,255,255,0.02)]">
                  <CheckCircle className="w-12 h-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-medium text-slate-300">Ready for Analysis</h3>
                <p className="text-sm mt-2 text-slate-500 max-w-sm text-center">Upload the data modules and initiate the audit sequence to generate the report.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
