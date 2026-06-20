import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function DashboardCharts({ records }) {
  // Timeline Distribution calculation
  const barChartData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const year = r.metadata?.year || 'Unknown';
      map[year] = (map[year] || 0) + 1;
    });
    return Object.keys(map).sort().map(year => ({ year, count: map[year] }));
  }, [records]);

  // Paradigm Classification calculation
  const pieChartData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const p = r.metadata?.extraction_paradigm || 'Unknown';
      map[p] = (map[p] || 0) + 1;
    });
    return Object.keys(map).map(name => ({ name, value: map[name] }));
  }, [records]);

  // NEW FEATURE: Aggregate Target UML Diagram Counts from the technical pipelines
  const umlChartData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const diagrams = r.technical_pipeline?.target_uml_diagrams || [];
      diagrams.forEach(diag => {
        if (diag) {
          map[diag] = (map[diag] || 0) + 1;
        }
      });
    });
    // Sort diagrams from highest frequency to lowest
    return Object.keys(map)
      .map(name => ({ name, count: map[name] }))
      .sort((a, b) => b.count - a.count);
  }, [records]);

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6 mb-8">
      {/* Top Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm md:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Publications Timeline</h3>
          <p className="text-xs text-slate-400 mb-4">Volume of uploaded research papers per year.</p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData}>
                <XAxis dataKey="year" fontSize={11} stroke="#94a3b8" tickLine={false} />
                <YAxis fontSize={11} stroke="#94a3b8" tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Extraction Framework Paradigms</h3>
          <p className="text-xs text-slate-400 mb-4">Traditional vs Generative approaches.</p>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieChartData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={5} dataKey="value">
                  {pieChartData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs mt-2 font-medium">
            {pieChartData.map((e, i) => (
              <div key={e.name} className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {e.name} ({e.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Target UML Diagrams Plot Summary */}
      {umlChartData.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm w-full">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Target UML Diagrams Scope Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Frequency of explicit design representations targeted across all ingested architectures.</p>

          {/* 1. Increased canvas tracking layout to 600px height for all 18 bars 👇 */}
          <div className="h-[600px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={umlChartData} layout="vertical" margin={{ left: 40, right: 30, top: 10, bottom: 10 }}>
                <XAxis type="number" fontSize={11} stroke="#94a3b8" tickLine={false} allowDecimals={false} />

                <YAxis
                  dataKey="name"
                  type="category"
                  fontSize={11}
                  stroke="#94a3b8"
                  tickLine={false}
                  width={200}
                  interval={0}
                />

                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={18}>
                  {umlChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}