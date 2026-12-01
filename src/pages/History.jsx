import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Trash2,
  ExternalLink,
  History as HistoryIcon,
  ArrowUpDown,
  Info,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  clearScanHistory,
  deleteScanRecord,
  loadScanHistory,
} from '../utils/storage';
import { formatDateTime, truncateText } from '../utils/formatters';

export default function History() {
  const [historyState, setHistoryState] = useState(() => loadScanHistory());
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const items = historyState.items;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .filter((item) => {
        if (riskFilter !== 'All' && item.classification !== riskFilter) return false;
        if (!q) return true;
        return (
          (item.normalizedUrl || '').toLowerCase().includes(q) ||
          (item.domain || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ta = new Date(a.timestamp).getTime();
        const tb = new Date(b.timestamp).getTime();
        return sortOrder === 'newest' ? tb - ta : ta - tb;
      });
  }, [items, searchQuery, riskFilter, sortOrder]);

  const handleDeleteOne = (id) => {
    deleteScanRecord(id);
    setHistoryState(loadScanHistory());
  };

  const handleClearAll = () => {
    clearScanHistory();
    setHistoryState(loadScanHistory());
    setConfirmClearOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14213D]">Scan History</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Search, filter, and revisit previous URL security reports.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="pg-btn-danger self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 flex items-center gap-2.5 text-xs text-[#1E40AF]">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          Scan history is stored locally in this browser&apos;s LocalStorage and is not
          synchronized across devices.
        </span>
      </div>

      {historyState.warning && (
        <div className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 text-sm text-[#92400E]">
          {historyState.warning}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No scan history found"
          description="Your scanned URLs will appear here automatically. Start by scanning a URL."
          actionLabel="Open URL Scanner"
          actionTo="/scanner"
        />
      ) : (
        <>
          {/* Search & Filters */}
          <div className="pg-card p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by URL or domain..."
                aria-label="Search scan history"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                aria-label="Filter by risk category"
                className="px-3 py-2 text-sm rounded-lg border border-[#E2E8F0] bg-white text-[#172033] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Classifications</option>
                <option value="High Risk">High Risk</option>
                <option value="Medium Risk">Medium Risk</option>
                <option value="Low Risk">Low Risk</option>
                <option value="Uncertain">Uncertain</option>
              </select>

              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
                className="pg-btn-secondary py-2 px-3 text-sm"
              >
                <ArrowUpDown className="w-4 h-4 text-[#64748B]" />
                <span>{sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching records"
              description="Try clearing your search query or selecting a different risk filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setRiskFilter('All');
              }}
            />
          ) : (
            <div className="pg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                      <th className="py-3 px-5">Domain / URL</th>
                      <th className="py-3 px-5">Risk Score</th>
                      <th className="py-3 px-5">Classification</th>
                      <th className="py-3 px-5">Date</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F7F9FC]/70 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-[#14213D]">{item.domain}</div>
                          <div className="text-xs text-[#64748B] font-mono">
                            {truncateText(item.normalizedUrl, 64)}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-bold text-[#14213D]">
                          {item.riskScore}/100
                        </td>
                        <td className="py-3.5 px-5">
                          <RiskBadge classification={item.classification} />
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#64748B] whitespace-nowrap">
                          {formatDateTime(item.timestamp)}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <Link
                              to={`/report/${item.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                            >
                              <span>View</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteOne(item.id)}
                              aria-label={`Delete scan for ${item.domain}`}
                              className="p-1.5 rounded-md text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEE2E2] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Scan History?"
        message="This will permanently delete all locally stored scan records from this browser. This action cannot be undone."
        confirmLabel="Yes, Clear All"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
