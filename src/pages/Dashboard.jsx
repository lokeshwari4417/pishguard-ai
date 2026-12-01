import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Activity,
  ScanSearch,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import EmptyState from '../components/EmptyState';
import { computeDashboardStats, loadScanHistory } from '../utils/storage';
import { formatDateTime, truncateText } from '../utils/formatters';

const PIE_COLORS = {
  'Low Risk': '#16A34A',
  'Medium Risk': '#F59E0B',
  'High Risk': '#DC2626',
  Uncertain: '#64748B',
};

export default function Dashboard() {
  const [{ items, warning }] = useState(() => loadScanHistory());

  const stats = useMemo(() => computeDashboardStats(items), [items]);

  const distributionData = useMemo(
    () =>
      [
        { name: 'Low Risk', value: stats.low },
        { name: 'Medium Risk', value: stats.medium },
        { name: 'High Risk', value: stats.high },
        { name: 'Uncertain', value: stats.uncertain },
      ].filter((d) => d.value > 0),
    [stats]
  );

  const activityData = useMemo(() => {
    const byDay = {};
    items.forEach((item) => {
      const d = new Date(item.timestamp);
      if (Number.isNaN(d.getTime())) return;
      const key = d.toISOString().slice(0, 10);
      if (!byDay[key]) {
        byDay[key] = { date: key, low: 0, medium: 0, high: 0, uncertain: 0, total: 0 };
      }
      byDay[key].total += 1;
      if (item.classification === 'Low Risk') byDay[key].low += 1;
      else if (item.classification === 'Medium Risk') byDay[key].medium += 1;
      else if (item.classification === 'High Risk') byDay[key].high += 1;
      else byDay[key].uncertain += 1;
    });
    return Object.values(byDay)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10);
  }, [items]);

  const recentScans = items.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14213D]">Security Dashboard</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Live analytics computed from your browser&apos;s LocalStorage scan history.
          </p>
        </div>

        <Link to="/scanner" className="pg-btn-primary self-start sm:self-auto">
          <ScanSearch className="w-4 h-4" />
          <span>New URL Scan</span>
        </Link>
      </div>

      {warning && (
        <div className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 text-sm text-[#92400E]">
          {warning}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Scanned"
          value={stats.total}
          subtitle="Stored locally"
          icon={Activity}
          tone="blue"
        />
        <StatCard
          title="High Risk"
          value={stats.high}
          subtitle="Score 70–100"
          icon={ShieldAlert}
          tone="red"
        />
        <StatCard
          title="Medium Risk"
          value={stats.medium}
          subtitle="Score 30–69"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Low Risk"
          value={stats.low}
          subtitle="Score 0–29"
          icon={ShieldCheck}
          tone="green"
        />
        <StatCard
          title="Uncertain"
          value={stats.uncertain}
          subtitle="Boundary / OOD"
          icon={HelpCircle}
          tone="slate"
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ScanSearch}
          title="No URL scans recorded yet"
          description="Scan your first URL to populate real-time risk distribution charts, activity timelines, and recent threat assessments."
          actionLabel="Scan Your First URL"
          actionTo="/scanner"
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="pg-card p-6">
              <h2 className="text-base font-semibold text-[#14213D]">
                Risk Classification Distribution
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Breakdown across {stats.total} local scan{stats.total === 1 ? '' : 's'}
              </p>

              <div className="h-64 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs">
                {distributionData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[d.name] }}
                    />
                    <span className="text-[#475569] font-medium">
                      {d.name}: {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pg-card p-6">
              <h2 className="text-base font-semibold text-[#14213D]">
                Scan Activity by Date
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Daily scan volume grouped by risk category
              </p>

              <div className="h-72 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="low" name="Low Risk" stackId="a" fill="#16A34A" />
                    <Bar dataKey="medium" name="Medium Risk" stackId="a" fill="#F59E0B" />
                    <Bar dataKey="high" name="High Risk" stackId="a" fill="#DC2626" />
                    <Bar dataKey="uncertain" name="Uncertain" stackId="a" fill="#64748B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Scanning Activity */}
          <div className="pg-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#14213D]">Recent Scanning Activity</h2>
                <p className="text-xs text-[#64748B]">Latest URLs evaluated in this browser</p>
              </div>
              <Link to="/history" className="text-xs font-semibold text-[#2563EB] hover:underline">
                View all history
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                    <th className="py-3 px-6">Domain / URL</th>
                    <th className="py-3 px-6">Risk Score</th>
                    <th className="py-3 px-6">Classification</th>
                    <th className="py-3 px-6">Scanned At</th>
                    <th className="py-3 px-6 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {recentScans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-[#F7F9FC]/70 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-[#14213D]">{scan.domain}</div>
                        <div className="text-xs text-[#64748B] font-mono">
                          {truncateText(scan.normalizedUrl, 60)}
                        </div>
                      </td>
                      <td className="py-3.5 px-6 font-bold text-[#14213D]">
                        {scan.riskScore}/100
                      </td>
                      <td className="py-3.5 px-6">
                        <RiskBadge classification={scan.classification} />
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#64748B] whitespace-nowrap">
                        {formatDateTime(scan.timestamp)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <Link
                          to={`/report/${scan.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          <span>Inspect</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
