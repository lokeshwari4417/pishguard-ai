import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Download,
  Copy,
  Printer,
  Check,
  ShieldAlert,
  Languages,
  Cpu,
  Clock,
  Globe,
  ArrowLeft,
  FileSearch,
} from 'lucide-react';
import RiskGauge from '../components/RiskGauge';
import RiskBadge from '../components/RiskBadge';
import AnalysisCard from '../components/AnalysisCard';
import IndicatorTable from '../components/IndicatorTable';
import EmptyState from '../components/EmptyState';
import { downloadPdfReport, formatReportAsText } from '../utils/reportGenerator';
import { formatDateTime } from '../utils/formatters';
import { getScanRecordById } from '../utils/storage';

export function ReportView({ report }) {
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState('en');
  const [pdfError, setPdfError] = useState(null);

  if (!report) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatReportAsText(report));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPdf = () => {
    setPdfError(null);
    try {
      downloadPdfReport(report);
    } catch (err) {
      setPdfError(err?.message || 'Failed to generate PDF report.');
    }
  };

  const topDrivers = (report.contributions || []).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="pg-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#14213D]">
              Security Analysis Report
            </h2>
            <RiskBadge classification={report.classification} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" />
              Domain: <strong className="text-[#172033]">{report.domain}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDateTime(report.timestamp)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button type="button" onClick={handleDownloadPdf} className="pg-btn-primary">
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
          <button type="button" onClick={handleCopy} className="pg-btn-secondary">
            {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Report'}</span>
          </button>
          <button type="button" onClick={() => window.print()} className="pg-btn-secondary">
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {pdfError && (
        <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#B91C1C]">
          {pdfError}
        </div>
      )}

      {/* Gauge + ML Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="pg-card p-6 flex flex-col items-center justify-center">
          <RiskGauge score={report.riskScore} classification={report.classification} />
          <div className="mt-4 w-full pt-4 border-t border-[#E2E8F0] grid grid-cols-2 gap-2 text-center">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64748B]">Model Output</p>
              <p className="text-xs font-semibold text-[#14213D] mt-0.5">
                {report.modelPrediction}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64748B]">Tree Consensus</p>
              <p className="text-xs font-semibold text-[#14213D] mt-0.5">
                {report.modelConfidence}% ({report.treeCount} trees)
              </p>
            </div>
          </div>
        </div>

        <div className="pg-card p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-base font-semibold text-[#14213D]">
              Explainable AI Assessment
            </h3>
          </div>

          <p className="text-sm text-[#334155] leading-relaxed">{report.explanation}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Submitted URL
              </p>
              <p className="mt-1 text-xs font-mono text-[#172033] break-all">
                {report.submittedUrl}
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Normalized URL
              </p>
              <p className="mt-1 text-xs font-mono text-[#172033] break-all">
                {report.normalizedUrl}
              </p>
            </div>
          </div>

          {/* Local Perturbation Feature Contributions */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
              Top Perturbation Drivers (Individual Prediction Explanation)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {topDrivers.map((d) => {
                const isUp = d.delta > 0;
                return (
                  <div
                    key={d.feature}
                    className="flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                  >
                    <span className="font-medium text-[#172033]">
                      {d.label}: <strong>{d.value}</strong>
                    </span>
                    <span
                      className={`font-semibold ${
                        d.delta === 0
                          ? 'text-[#64748B]'
                          : isUp
                          ? 'text-[#DC2626]'
                          : 'text-[#16A34A]'
                      }`}
                    >
                      {d.delta === 0
                        ? 'Neutral'
                        : `${isUp ? '+' : ''}${(d.delta * 100).toFixed(1)} pts`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* URL Character Highlighting */}
      <AnalysisCard
        normalizedUrl={report.normalizedUrl}
        domain={report.domain}
        isPunycode={report.isPunycode}
      />

      {/* Heuristic Indicator Table */}
      <IndicatorTable indicators={report.indicators} />

      {/* Extracted Features Grid */}
      <div className="pg-card p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#14213D]">
            Extracted URL Feature Vector (20 Features)
          </h3>
          <p className="text-xs text-[#64748B]">
            Exact numeric features passed to the browser-based Random Forest model.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {(report.features || []).map((f) => (
            <div
              key={f.name}
              className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 py-2.5"
            >
              <p className="text-[11px] text-[#64748B] truncate" title={f.label}>
                {f.label}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#14213D]">{f.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Security Recommendations (English & Tamil) */}
      <div className="pg-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-base font-semibold text-[#14213D]">
              Security Recommendations
            </h3>
          </div>

          <div className="inline-flex rounded-lg border border-[#E2E8F0] p-0.5 bg-[#F7F9FC] self-start">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                lang === 'en' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('ta')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                lang === 'ta' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              தமிழ் (Tamil)
            </button>
          </div>
        </div>

        <ul className="space-y-2.5 text-sm text-[#334155]">
          {(report.recommendations?.[lang] || report.recommendations?.en || []).map((rec, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span className="leading-relaxed">{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] px-5 py-4 text-xs text-[#64748B]">
        <strong className="text-[#172033]">Disclaimer:</strong> {report.disclaimer}
      </div>
    </div>
  );
}

export default function AnalysisReport() {
  const { id } = useParams();
  const location = useLocation();
  const report = location.state?.report || (id ? getScanRecordById(id) : null);

  if (!report) {
    return (
      <EmptyState
        icon={FileSearch}
        title="Scan report not found"
        description="This report may have been deleted from your browser's LocalStorage or scanned on another device."
        actionLabel="Scan a New URL"
        actionTo="/scanner"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="no-print">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#2563EB]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Scan History</span>
        </Link>
      </div>
      <ReportView report={report} />
    </div>
  );
}
