import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  Filter,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { analyzeUrl } from '../ml/prediction';
import { exportBulkResultsCsv } from '../utils/reportGenerator';
import { truncateText } from '../utils/formatters';

/**
 * Resolve the URL column index and data rows from parsed CSV array-of-arrays.
 * Returns { ok: boolean, error?: string, urlColIdx?: number, dataRows?: Array }
 */
export function resolveCsvUrlColumn(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: 'The uploaded CSV file is empty.' };
  }

  const firstRow = Array.isArray(rows[0]) ? rows[0] : [String(rows[0] ?? '')];
  const normalizedHeaders = firstRow.map((cell) =>
    String(cell ?? '').replace(/^\uFEFF/, '').trim().toLowerCase()
  );

  // Check if first row is a header containing a URL column name
  const urlHeaderIdx = normalizedHeaders.findIndex((h) =>
    /^(url|urls|website|website_url|link|domain)$/.test(h) || h.includes('url')
  );

  if (urlHeaderIdx !== -1) {
    const dataRows = rows.slice(1);
    if (dataRows.length === 0) {
      return { ok: false, error: 'No URL rows found after the CSV header.' };
    }
    return { ok: true, urlColIdx: urlHeaderIdx, dataRows };
  }

  // Single-column headerless CSV
  if (firstRow.length === 1) {
    return { ok: true, urlColIdx: 0, dataRows: rows };
  }

  // Multi-column CSV without a recognized URL header: check if any column looks like a URL
  const sampleRow = rows.length > 1 && Array.isArray(rows[1]) ? rows[1] : firstRow;
  const inferredIdx = sampleRow.findIndex((cell) => /^https?:\/\//i.test(String(cell ?? '').trim()));
  if (inferredIdx !== -1) {
    const startIdx = /^https?:\/\//i.test(String(firstRow[inferredIdx] ?? '').trim()) ? 0 : 1;
    const dataRows = rows.slice(startIdx);
    if (dataRows.length === 0) {
      return { ok: false, error: 'No URL rows found in the CSV file.' };
    }
    return { ok: true, urlColIdx: inferredIdx, dataRows };
  }

  return {
    ok: false,
    error: 'Missing URL column. Include a column header named "url" or upload a single-column CSV of URLs.',
  };
}

export default function BulkScanner() {
  const [results, setResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    // Allow re-uploading the same file
    event.target.value = '';
    if (!file) return;

    setError(null);
    setResults([]);
    setProgress(0);
    setFilter('All');
    setFileName(file.name);

    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setError('Please upload a valid .csv file.');
      return;
    }

    setIsProcessing(true);

    Papa.parse(file, {
      skipEmptyLines: true,
      complete: (parsed) => {
        try {
          const resolved = resolveCsvUrlColumn(parsed.data);
          if (!resolved.ok) {
            setError(resolved.error);
            setIsProcessing(false);
            return;
          }

          const { urlColIdx, dataRows } = resolved;
          const processed = [];
          const chunkSize = 50;
          let index = 0;

          const processChunk = () => {
            const end = Math.min(index + chunkSize, dataRows.length);
            for (let i = index; i < end; i += 1) {
              const row = dataRows[i];
              const rawUrl = Array.isArray(row)
                ? String(row[urlColIdx] ?? '').trim()
                : String(row ?? '').trim();

              if (!rawUrl) {
                processed.push({
                  rowIndex: i + 1,
                  submittedUrl: '(empty row)',
                  valid: false,
                  error: 'Empty URL cell',
                });
                continue;
              }

              const analysis = analyzeUrl(rawUrl);
              if (!analysis.ok) {
                processed.push({
                  rowIndex: i + 1,
                  submittedUrl: rawUrl,
                  valid: false,
                  error: analysis.error,
                });
              } else {
                processed.push({
                  rowIndex: i + 1,
                  submittedUrl: analysis.submittedUrl,
                  valid: true,
                  domain: analysis.domain,
                  riskScore: analysis.riskScore,
                  classification: analysis.classification,
                  modelPrediction: analysis.modelPrediction,
                });
              }
            }

            index = end;
            setProgress(Math.round((index / dataRows.length) * 100));

            if (index < dataRows.length) {
              setTimeout(processChunk, 0);
            } else {
              setResults(processed);
              setIsProcessing(false);
            }
          };

          processChunk();
        } catch {
          setError('Failed to parse CSV rows. Please check the file formatting.');
          setIsProcessing(false);
        }
      },
      error: () => {
        setError('Unable to read the CSV file.');
        setIsProcessing(false);
      },
    });
  };

  const handleDownloadSample = () => {
    const csvContent = [
      'url',
      'https://www.wikipedia.org',
      'https://github.com/login',
      'http://192.168.10.55/verify-banking/login.php',
      'http://paypal.com.secure-update-session.example.net/confirm',
      'invalid-not-a-url',
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'phishguard_sample_urls.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const summary = useMemo(() => {
    const counts = { total: results.length, high: 0, medium: 0, low: 0, uncertain: 0, invalid: 0 };
    results.forEach((r) => {
      if (!r.valid) counts.invalid += 1;
      else if (r.classification === 'High Risk') counts.high += 1;
      else if (r.classification === 'Medium Risk') counts.medium += 1;
      else if (r.classification === 'Low Risk') counts.low += 1;
      else counts.uncertain += 1;
    });
    return counts;
  }, [results]);

  const filteredResults = useMemo(() => {
    if (filter === 'All') return results;
    if (filter === 'Invalid') return results.filter((r) => !r.valid);
    return results.filter((r) => r.valid && r.classification === filter);
  }, [results, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14213D]">Bulk CSV URL Scanner</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Upload a CSV file to validate and score multiple URLs locally in your browser.
          </p>
        </div>

        <button type="button" onClick={handleDownloadSample} className="pg-btn-secondary self-start">
          <Download className="w-4 h-4" />
          <span>Download Sample CSV</span>
        </button>
      </div>

      {/* Upload Box */}
      <div className="pg-card p-6">
        <label
          htmlFor="csv-upload"
          className="flex flex-col items-center justify-center border-2 border-dashed border-[#CBD5E1] rounded-xl p-8 text-center cursor-pointer hover:border-[#2563EB] hover:bg-[#EFF6FF]/40 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-[#14213D]">
            {fileName ? `Selected: ${fileName}` : 'Click to choose a CSV file'}
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            Processed 100% locally in your browser. No file is uploaded to any server.
          </p>
          <input
            id="csv-upload"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        {isProcessing && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs font-medium text-[#14213D]">
              <span>Processing URLs locally...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full bg-[#2563EB] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {results.length === 0 && !isProcessing ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="No bulk scan results yet"
          description="Upload a CSV file containing URLs (or download our sample CSV) to inspect multiple links at once."
        />
      ) : null}

      {results.length > 0 && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Total Rows" value={summary.total} tone="blue" />
            <StatCard title="High Risk" value={summary.high} tone="red" />
            <StatCard title="Medium Risk" value={summary.medium} tone="amber" />
            <StatCard title="Low Risk" value={summary.low} tone="green" />
            <StatCard title="Uncertain / Invalid" value={summary.uncertain + summary.invalid} tone="slate" />
          </div>

          <div className="pg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#64748B]" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  aria-label="Filter bulk scan results"
                  className="px-3 py-1.5 text-sm rounded-lg border border-[#E2E8F0] bg-white text-[#172033]"
                >
                  <option value="All">All Rows ({results.length})</option>
                  <option value="High Risk">High Risk ({summary.high})</option>
                  <option value="Medium Risk">Medium Risk ({summary.medium})</option>
                  <option value="Low Risk">Low Risk ({summary.low})</option>
                  <option value="Uncertain">Uncertain ({summary.uncertain})</option>
                  <option value="Invalid">Invalid URLs ({summary.invalid})</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => exportBulkResultsCsv(filteredResults)}
                className="pg-btn-primary py-2 text-xs sm:text-sm"
              >
                <Download className="w-4 h-4" />
                <span>Export Results CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                    <th className="py-3 px-5">#</th>
                    <th className="py-3 px-5">Submitted URL</th>
                    <th className="py-3 px-5">Domain</th>
                    <th className="py-3 px-5">Risk Score</th>
                    <th className="py-3 px-5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {filteredResults.map((row) => (
                    <tr key={row.rowIndex} className="hover:bg-[#F7F9FC]/70">
                      <td className="py-3 px-5 text-xs text-[#64748B]">{row.rowIndex}</td>
                      <td className="py-3 px-5 font-mono text-xs text-[#172033]">
                        {truncateText(row.submittedUrl, 58)}
                      </td>
                      <td className="py-3 px-5 text-xs font-medium text-[#14213D]">
                        {row.valid ? row.domain : '—'}
                      </td>
                      <td className="py-3 px-5 font-bold text-[#14213D]">
                        {row.valid ? `${row.riskScore}/100` : '—'}
                      </td>
                      <td className="py-3 px-5">
                        {row.valid ? (
                          <RiskBadge classification={row.classification} />
                        ) : (
                          <span className="text-xs text-[#DC2626] font-medium">
                            Invalid: {row.error}
                          </span>
                        )}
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
