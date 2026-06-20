import React, { useState, useEffect } from 'react';
import { Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

export default function SearchView({ onRowClick }) {
  const [availableFilters, setAvailableFilters] = useState(null);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState('desc');
  const [titleInput, setTitleInput] = useState('');

  // Active filter selections
  const [selectedFilters, setSelectedFilters] = useState({
    years: [], paradigms: [], publishers: [], source_artifacts: [], source_artifact_names: [], target_uml_diagrams: []
  });

  // Load configuration bounds directly from active db records mapping
  useEffect(() => {
    fetch('/api/v1/search/filters')
      .then(res => res.json())
      .then(data => setAvailableFilters(data));
  }, []);

  // Submit search query payload
  const executeSearch = (targetPage = 1, currentSort = sortOrder) => {
    const payload = {
      title: titleInput,
      ...selectedFilters,
      sort_year: currentSort,
      page: targetPage,
      per_page: 30
    };

    fetch('/api/v1/search/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        setResults(data.results);
        setTotal(data.total);
        setPage(data.page);
      });
  };

  // Run automatically when filters, sorting, or pages toggle
  useEffect(() => {
    executeSearch(1, sortOrder);
  }, [selectedFilters, sortOrder]);

  const toggleCheckbox = (category, value) => {
    setSelectedFilters(prev => {
      const current = prev[category];
      const updated = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const totalPages = Math.ceil(total / 30) || 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-4 text-xs text-slate-700">
      
      {/* LEFT FILTER MANAGEMENT SIDEBAR panel */}
      <div className="space-y-5 bg-white p-5 rounded-xl border border-slate-200 shadow-xs h-fit">
        <h3 className="text-sm font-bold text-slate-900 mb-2">Search Filters</h3>
        
        {/* Title Input Field */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Title Query</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Type keyword..." 
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && executeSearch(1)}
              className="w-full pl-8 pr-3 py-2 border rounded-lg focus:outline-indigo-500"
            />
            <Search size={14} className="absolute left-2.5 top-3 text-slate-400" />
          </div>
        </div>

        {availableFilters && Object.entries({
          years: "Metadata Years",
          paradigms: "Extraction Paradigms",
          publishers: "Publishers",
          source_artifacts: "Source Artifacts",
          source_artifact_names: "Artifact Names",
          target_uml_diagrams: "Target UML Diagrams"
        }).map(([key, label]) => (
          <div key={key} className="border-t pt-3">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</span>
            <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
              {availableFilters[key]?.map(val => (
                <label key={val} className="flex items-center gap-2 cursor-pointer hover:text-indigo-600 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={selectedFilters[key].includes(val)} 
                    onChange={() => toggleCheckbox(key, val)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                  />
                  <span>{val}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        
        <button onClick={() => executeSearch(1)} className="w-full mt-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors">
          Apply Filters
        </button>
      </div>

      {/* RIGHT RESULTS TABLE LAYOUT PANELS */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold tracking-wider text-[10px] uppercase">
                <th className="p-4 w-2/5">Title</th>
                <th className="p-4">Publisher</th>
                <th className="p-4">Paradigm</th>
                <th className="p-4">Target UML Diagrams</th>
                <th className="p-4 cursor-pointer hover:bg-slate-100 text-indigo-600 transition-colors" onClick={() => setSortOrder(p => p === 'desc' ? 'asc' : 'desc')}>
                  <div className="flex items-center gap-1">
                    Year <ArrowUpDown size={12} />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {results.length > 0 ? results.map((row, idx) => (
                <tr 
                  key={idx} 
                  onClick={() => onRowClick(row)} 
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                >
                  <td className="p-4 font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 max-w-sm">{row.metadata?.title}</td>
                  <td className="p-4 text-slate-500">{row.metadata?.publisher || "N/A"}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] ${row.metadata?.extraction_paradigm === 'Traditional' ? 'bg-blue-50 text-blue-700' : 'bg-indigo-50 text-indigo-700'}`}>
                      {row.metadata?.extraction_paradigm}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {row.technical_pipeline?.target_uml_diagrams?.map((d, i) => (
                        <span key={i} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">{d}</span>
                      )) || <span className="text-slate-400 italic">None</span>}
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-slate-900">{row.metadata?.year}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-slate-400 italic bg-white">
                    No literature documents matched your active filter parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION INTERACTION ACTION STRIP */}
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-slate-400 font-medium">Showing entries <b>{Math.min(total, (page-1)*30 + 1)}</b> to <b>{Math.min(total, page*30)}</b> of <b>{total}</b> total records</span>
          <div className="flex items-center gap-1.5">
            <button 
              disabled={page === 1} 
              onClick={() => executeSearch(page - 1)}
              className="p-1.5 border rounded-lg hover:bg-slate-50 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 text-slate-700 font-bold">Page {page} of {totalPages}</span>
            <button 
              disabled={page === totalPages} 
              onClick={() => executeSearch(page + 1)}
              className="p-1.5 border rounded-lg hover:bg-slate-50 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}