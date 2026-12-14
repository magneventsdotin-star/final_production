'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Bot, MapPin, Target, RefreshCw } from 'lucide-react';

export default function TelemetryDashboardPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const [data, setData] = useState<any>({ hourly: [], crawlers: [], cities: [], campaigns: [] });
  const [loading, setLoading] = useState(true);

  const load = async (r = range) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/telemetry/summary?range=${r}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(range);
  }, [range]);

  const maxHuman = Math.max(1, ...(data.hourly || []).map((h: any) => h.humans));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Telemetry &amp; Attribution</h1>
          <p className="text-sm text-slate-500">IST hourly client pulse, bot crawlers, converting cities &amp; campaign ROI</p>
        </div>
        <div className="flex items-center gap-2">
          {(['today', '7d', '30d'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                range === r ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {r === 'today' ? 'Today' : r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
          <button
            onClick={() => load(range)}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 1. Hourly Traffic & Lead Pulse */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-4 w-4 text-blue-600" />
          <h2 className="font-semibold text-slate-900">Hourly Traffic &amp; Lead Pulse (IST)</h2>
        </div>
        <div className="grid grid-cols-12 sm:grid-cols-24 gap-1.5 items-end h-40 pt-4">
          {(data.hourly || []).map((h: any) => (
            <div key={h.hour} className="flex flex-col items-center gap-1 group relative">
              <div className="w-full flex flex-col items-center justify-end h-28">
                <div
                  className="w-full bg-blue-500 rounded-t"
                  style={{ height: `${Math.max(4, Math.round((h.humans / maxHuman) * 100))}%` }}
                  title={`${h.hour} IST: ${h.humans} humans, ${h.leads} leads`}
                />
              </div>
              <span className="text-[10px] text-slate-400">{h.hour.slice(0, 2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Crawler Activity Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bot className="h-4 w-4 text-purple-600" />
          <h2 className="font-semibold text-slate-900">Top Crawlers / Bots</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 border-b">
              <tr><th className="py-2">Crawler</th><th>Hits</th><th>Share</th><th>Top City</th></tr>
            </thead>
            <tbody>
              {(data.crawlers || []).map((c: any) => (
                <tr key={c.name} className="border-b last:border-0">
                  <td className="py-2 font-medium">{c.name}</td>
                  <td>{c.hits}</td>
                  <td>{c.share}%</td>
                  <td>{c.topCity}</td>
                </tr>
              ))}
              {(!data.crawlers || data.crawlers.length === 0) && (
                <tr><td colSpan={4} className="py-4 text-center text-slate-400">No crawler hits recorded yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. City Performance Leaderboard */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="h-4 w-4 text-emerald-600" />
          <h2 className="font-semibold text-slate-900">Top Converting Cities</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 border-b">
              <tr><th className="py-2">City</th><th>Human Visits</th><th>Crawler Hits</th><th>Form Fills</th><th>Conv. Rate</th></tr>
            </thead>
            <tbody>
              {(data.cities || []).map((c: any) => (
                <tr key={c.city} className="border-b last:border-0">
                  <td className="py-2 font-medium capitalize">{c.city}</td>
                  <td>{c.humans}</td>
                  <td>{c.crawlers}</td>
                  <td className="font-semibold text-emerald-700">{c.leads}</td>
                  <td>{c.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Campaign Client ROI Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target className="h-4 w-4 text-amber-600" />
          <h2 className="font-semibold text-slate-900">Campaign Client Attribution</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 border-b">
              <tr><th className="py-2">Source</th><th>Campaign</th><th>Human Visits</th><th>Form Fills</th><th>Conv. Rate</th></tr>
            </thead>
            <tbody>
              {(data.campaigns || []).map((c: any, idx: number) => (
                <tr key={`${c.source}-${c.campaign}-${idx}`} className="border-b last:border-0">
                  <td className="py-2 font-medium">{c.source}</td>
                  <td>{c.campaign}</td>
                  <td>{c.humans}</td>
                  <td className="font-semibold text-amber-700">{c.leads}</td>
                  <td>{c.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
