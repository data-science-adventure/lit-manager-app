import React from 'react';

// Added onClick property here 👇
export default function StatCard({ title, year, paradigm, summary, publisher, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{publisher || "IEEE"}</span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          paradigm === 'Traditional' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
        }`}>
          {paradigm}
        </span>
      </div>
      <h3 className="text-base font-bold text-slate-900 mt-2 line-clamp-2" title={title}>{title}</h3>
      <p className="text-xs text-indigo-600 font-semibold mt-1">Published: {year}</p>
      <p className="mt-3 text-xs text-slate-500 line-clamp-3 leading-relaxed">{summary}</p>
    </div>
  );
}