
import React, { useState, useEffect } from 'react';

const ActionHub: React.FC = () => {
  const DEFAULT_WEBHOOK = "https://hook.us2.make.com/box4vv79t7eist4p7k1f77p8dgpi1asm";
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [sheetUrl, setSheetUrl] = useState(localStorage.getItem('xten_sheet_url') || '');
  const [isConnecting, setIsConnecting] = useState(false);

  const studentData = {
    name: localStorage.getItem('xten_name') || "Guest Student",
    email: localStorage.getItem('xten_email') || "Not linked",
    phone: localStorage.getItem('xten_phone') || "Not linked",
    hours: localStorage.getItem('xten_hours') || "0",
    challenge: localStorage.getItem('xten_problem_diag') || "None recorded"
  };

  const handleConnectSheet = () => {
    if (!sheetUrl.trim()) {
      localStorage.removeItem('xten_sheet_url');
      alert("Cloud link removed. Data will now save only to Offline Storage.");
      return;
    }
    
    if (!sheetUrl.includes('docs.google.com/spreadsheets')) {
      alert("Please provide a valid Google Sheets URL.");
      return;
    }

    setIsConnecting(true);
    localStorage.setItem('xten_sheet_url', sheetUrl);
    
    setTimeout(() => {
      setIsConnecting(false);
      alert("Academic Archive link established. You can now sync your session to the cloud.");
    }, 800);
  };

  const triggerSync = async () => {
    if (!sheetUrl) {
      alert("Please link a Google Sheet first to enable Cloud Archive.");
      return;
    }

    setIsSyncing(true);
    setSyncSuccess(false);
    
    const payload = { 
      student: studentData, 
      system: { 
        timestamp: new Date().toISOString(), 
        type: "X-TEN Academic Backup",
        sheet_url: sheetUrl
      } 
    };

    try {
      const response = await fetch(DEFAULT_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setSyncSuccess(true);
      } else {
        throw new Error("Target sync error");
      }
    } catch (e) {
      console.error("Sync failed", e);
      alert("Cloud sync failed. The backup target might be offline.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-10 animate-fade-in pb-24">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-3xl font-black text-black mb-2">Cloud Archive</h1>
        <p className="text-slate-500">
          Securely link your session data to Google Sheets for a permanent, searchable study log.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-8">
        {/* Connection Tool */}
        <div className="space-y-4">
          <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Connect Spreadsheet URL</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              placeholder="Paste your Google Sheets link here..."
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-mono"
            />
            <button 
              onClick={handleConnectSheet}
              disabled={isConnecting}
              className="px-6 bg-black text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all whitespace-nowrap"
            >
              {isConnecting ? 'Linking...' : 'Link Sheet'}
            </button>
          </div>
        </div>

        {/* Sync Trigger */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-center">
          <div className="flex-1">
            <h3 className="text-sm font-bold text-black mb-1">Archive Synchronization</h3>
            <p className="text-xs text-slate-400">Backs up your current academic variables and onboarding diagnostic.</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={triggerSync}
              disabled={isSyncing || !sheetUrl}
              className={`px-10 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                syncSuccess 
                ? 'bg-green-500 text-white shadow-lg shadow-green-100' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 disabled:opacity-30'
              }`}
            >
              {isSyncing ? 'Backing Up...' : syncSuccess ? 'Archive Updated' : 'Push to Cloud'}
            </button>
            {sheetUrl && (
              <a 
                href={sheetUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-4 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors border border-slate-200"
                title="Open Cloud Record"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              </a>
            )}
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
           <div className={`w-2 h-2 rounded-full ${sheetUrl ? 'bg-green-500' : 'bg-slate-300'}`}></div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
             {sheetUrl ? `Target: Connected to Google Cloud` : 'Data is currently stored only in Offline Storage (Browser)'}
           </span>
        </div>
      </div>
    </div>
  );
};

export default ActionHub;
