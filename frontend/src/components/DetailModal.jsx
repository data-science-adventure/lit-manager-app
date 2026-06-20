import React, { useState } from 'react';
import { X, Layers, Cpu, BarChart3, Bookmark } from 'lucide-react';

export default function DetailModal({ record, onClose }) {
  const [activeTab, setActiveTab] = useState('pipeline');
  if (!record) return null;

  const tabs = [
    { id: 'pipeline', label: 'Pipeline', icon: <Layers size={16} /> },
    { id: 'track', label: 'Paradigm Specs', icon: <Cpu size={16} /> },
    { id: 'evaluation', label: 'Empirical Evaluation', icon: <BarChart3 size={16} /> },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {record.metadata?.extraction_paradigm}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-2">{record.metadata?.title}</h2>
            <p className="text-xs text-slate-400 mt-1">{record.metadata?.citation || "No citation provided."}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation Bars */}
        <div className="flex border-b border-slate-100 px-6 bg-white gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Tab Content Container */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 text-xs">
          
          {activeTab === 'pipeline' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Bookmark size={16} className="text-indigo-500" /> Source & Target Architecture</h3>
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Source Artifact</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{record.technical_pipeline?.source_artifact || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Artifact Name</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{record.technical_pipeline?.source_artifact_name || 'N/A'}</p>
                </div>
              </div>
              <div>
                <p className="text-slate-500 font-semibold mb-1">Target UML Diagrams</p>
                <div className="flex flex-wrap gap-1.5">
                  {record.technical_pipeline?.target_uml_diagrams?.map((d, i) => (
                    <span key={i} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">{d}</span>
                  )) || <span className="text-slate-400 italic">None registered</span>}
                </div>
              </div>
              <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/60">
                <p className="font-semibold text-indigo-900">Core Contribution Summary</p>
                <p className="text-slate-600 mt-1 leading-relaxed">{record.editorial_critique?.core_contribution}</p>
              </div>
            </div>
          )}

          {activeTab === 'track' && (
            <div className="space-y-4">
              {record.metadata?.extraction_paradigm === 'Traditional' ? (
                <>
                  <h3 className="text-sm font-bold text-slate-900">Parsing Infrastructure</h3>
                  <p className="bg-slate-50 p-3 rounded-lg border text-slate-600 leading-relaxed">{record.traditional_track_details?.parsing_infrastructure || "Not Provided"}</p>
                  <h3 className="text-sm font-bold text-slate-900">Extraction Rule Logics</h3>
                  <p className="bg-slate-50 p-3 rounded-lg border text-slate-600 leading-relaxed">{record.traditional_track_details?.extraction_rules || "Not Provided"}</p>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-bold text-slate-900">Evaluated Foundation Models</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {record.genai_track_details?.models_evaluated?.map((m, i) => (
                      <span key={i} className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md font-medium border border-indigo-100">{m}</span>
                    )) || <span className="text-slate-400 italic">No LLMs declared</span>}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-4">Architecture Prompt Pattern</h3>
                  <p className="bg-slate-50 p-3 rounded-lg border text-slate-600">{record.genai_track_details?.architecture_pattern || "Not Provided"}</p>
                  <h3 className="text-sm font-bold text-slate-900">Verification Loop System</h3>
                  <p className="bg-slate-50 p-3 rounded-lg border text-slate-600">{record.genai_track_details?.verification_loop || "Not Provided"}</p>
                </>
              )}
            </div>
          )}

          {activeTab === 'evaluation' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border">
                  <span className="text-slate-400 font-medium">Benchmark Dataset</span>
                  <p className="font-bold text-slate-800 mt-0.5">{record.empirical_evaluation?.benchmark_dataset || "None Specified"}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border">
                  <span className="text-slate-400 font-medium">Diagram Syntax Validity Rate</span>
                  <p className="font-bold text-emerald-600 mt-0.5">{record.empirical_evaluation?.diagram_syntax_validity_rate || "N/A"}</p>
                </div>
              </div>
              
              <h4 className="font-bold text-slate-900 mt-2">Static Structural Quality Metrics</h4>
              <div className="grid grid-cols-3 gap-3 text-[11px] bg-slate-50/50 p-3 rounded-xl border">
                <div>
                  <span className="text-slate-400 block">Node Precision/Recall</span>
                  <span className="font-semibold text-slate-800">{record.empirical_evaluation?.static_structural_metrics?.node_precision_recall || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Edge Alignment</span>
                  <span className="font-semibold text-slate-800">{record.empirical_evaluation?.static_structural_metrics?.edge_alignment || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Graph Edit Distance</span>
                  <span className="font-semibold text-slate-800">{record.empirical_evaluation?.static_structural_metrics?.graph_edit_distance || 'N/A'}</span>
                </div>
              </div>
            </div>
          )}

        </div>
        
        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors">
            Close View
          </button>
        </div>

      </div>
    </div>
  );
}