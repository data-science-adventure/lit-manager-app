import React, { useState, useEffect } from 'react';
import StatCard from './components/StatCard';
import DashboardCharts from './components/DashboardCharts';
import DetailModal from './components/DetailModal';
import SearchView from './components/SearchView'; // 1. Import new SearchView page

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard'); // Active routing: dashboard / search
  const [records, setRecords] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [message, setMessage] = useState({ text: '', isError: false });

  const fetchRecords = () => {
    fetch('/api/v1/records')
      .then(res => res.json())
      .then(data => setRecords(data))
      .catch(err => console.error("Error loading documents:", err));
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    setMessage({ text: '', isError: false });

    try {
      const res = await fetch('/api/v1/records/upload', { method: 'POST', body: formData });
      const result = await res.json();
      if (!res.ok) throw new Error(result.detail || "Upload error");
      setMessage({ text: result.message, isError: false });
      fetchRecords();
    } catch (err) {
      setMessage({ text: err.message, isError: true });
    } finally {
      setUploading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Are you sure you want to clear the database?")) return;
    await fetch('/api/v1/records/clear', { method: 'DELETE' });
    setMessage({ text: "Database cleared.", isError: false });
    setRecords([]);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-12">
      
      {/* TOP CORE APP LAYER STICKY HEADER BANNER */}
      <nav className="bg-white border-b border-slate-200 py-4 px-8 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-indigo-600 animate-pulse" />
              <h1 className="text-lg font-bold tracking-tight text-slate-900">Literature Analytics</h1>
            </div>
            
            {/* 2. New Tab Navigation System Links 👇 */}
            <div className="flex items-center border-l pl-6 gap-4 text-xs font-bold uppercase tracking-wider">
              <button 
                onClick={() => setCurrentTab('dashboard')} 
                className={`pb-0.5 transition-colors ${currentTab === 'dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Dashboard Analytics
              </button>
              <button 
                onClick={() => setCurrentTab('search')} 
                className={`pb-0.5 transition-colors ${currentTab === 'search' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Search Directory
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-indigo-700 transition-colors shadow-xs">
              {uploading ? 'Processing File...' : 'Load JSON File'}
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" disabled={uploading} />
            </label>
            {records.length > 0 && (
              <button onClick={handleClear} className="text-xs font-medium bg-white text-rose-600 border border-rose-200 px-3 py-2 rounded-lg hover:bg-rose-50 transition-colors">
                Clear All
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 mt-8">
        {message.text && (
          <div className={`p-4 rounded-xl text-xs font-semibold mb-6 border ${
            message.isError ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* 3. Conditional Sub-view router mounting conditional matrix 👇 */}
        {currentTab === 'search' ? (
          <SearchView onRowClick={(row) => setSelectedRecord(row)} />
        ) : records.length > 0 ? (
          <>
            <DashboardCharts records={records} />
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Indexed Documents ({records.length})</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {records.map((r, i) => (
                <StatCard 
                  key={i}
                  title={r.metadata?.title}
                  year={r.metadata?.year}
                  paradigm={r.metadata?.extraction_paradigm}
                  summary={r.editorial_critique?.core_contribution}
                  publisher={r.metadata?.publisher}
                  onClick={() => setSelectedRecord(r)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-200/80 border-dashed max-w-xl mx-auto mt-12 px-6">
            <h3 className="text-base font-bold text-slate-800">No data records indexed</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Upload the JSON requirements tracking file snippet using the header tool above to generate analytics summaries.</p>
          </div>
        )}
      </main>

      {selectedRecord && (
        <DetailModal 
          record={selectedRecord} 
          onClose={() => setSelectedRecord(null)} 
        />
      )}
    </div>
  );
}