import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Cpu,
  Lock,
  FileText,
  ArrowRight,
  Layers,
  Eye,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import URLInput from '../components/URLInput';
import { analyzeUrl } from '../ml/prediction';
import { saveScanRecord } from '../utils/storage';
import modelMetrics from '../data/modelMetrics.json';
import { formatNumber, formatPercent } from '../utils/formatters';

export default function Home() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleScan = (targetUrl) => {
    setError(null);
    setIsLoading(true);
    try {
      const result = analyzeUrl(targetUrl);
      if (!result.ok) {
        setError(result.error);
        setIsLoading(false);
        return;
      }
      saveScanRecord(result);
      navigate(`/report/${result.id}`, { state: { report: result } });
    } catch {
      setError('An unexpected error occurred while analyzing the URL.');
      setIsLoading(false);
    }
  };

  const rfMetrics = modelMetrics?.selectedMetrics;
  const dataset = modelMetrics?.dataset;

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="pg-card p-6 sm:p-10 lg:p-12 bg-gradient-to-br from-white via-white to-[#EFF6FF] border-[#E2E8F0]">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            <ShieldCheck className="w-4 h-4" />
            <span>AI-Powered Phishing Website Detection</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#14213D] leading-tight">
            Detect Threats.{' '}
            <span className="text-[#2563EB]">Browse Safely.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#64748B] max-w-2xl mx-auto leading-relaxed">
            PhishGuard AI inspects suspicious URLs directly inside your browser using a
            trained Scikit-learn Random Forest classifier—delivering instant risk scores,
            explainable feature insights, and downloadable PDF reports with zero server uploads.
          </p>

          <div className="pt-3 text-left">
            <URLInput
              value={url}
              onChange={(val) => {
                setUrl(val);
                if (error) setError(null);
              }}
              onSubmit={handleScan}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>
      </section>

      {/* Project Stats Strip (Actual Model & Dataset Info Only) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Training Dataset
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#14213D]">
            {dataset?.deduplicated_rows ? formatNumber(dataset.deduplicated_rows) : '—'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Unique URLs (PhiUSIIL UCI)</p>
        </div>

        <div className="pg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Random Forest Accuracy
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#2563EB]">
            {rfMetrics?.accuracy ? formatPercent(rfMetrics.accuracy) : '—'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Held-out domain-split test set</p>
        </div>

        <div className="pg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            URL Features
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#14213D]">20</p>
          <p className="mt-1 text-xs text-[#64748B]">100% reproducible in browser</p>
        </div>

        <div className="pg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            External Calls
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#16A34A]">0</p>
          <p className="mt-1 text-xs text-[#64748B]">Pure client-side inference</p>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#14213D]">
              Built for Real-World URL Security
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Every prediction runs locally without visiting, fetching, or executing submitted links.
            </p>
          </div>
          <Link
            to="/model-performance"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            View model benchmarks
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Cpu,
              title: 'Exported Random Forest Engine',
              desc: 'Trained in Python with Scikit-learn and exported as 50 decision trees executed directly in JavaScript.',
            },
            {
              icon: Eye,
              title: 'Explainable AI Perturbation',
              desc: 'See which URL characteristics—such as IP hostnames, subdomains, or keywords—shifted the model score.',
            },
            {
              icon: Lock,
              title: 'Zero-Trust Privacy',
              desc: 'No database, no external APIs, and no automatic URL fetching. Scan history stays in your browser.',
            },
            {
              icon: Layers,
              title: 'Bulk CSV URL Scanning',
              desc: 'Upload a CSV file of links to validate, score, filter, and export security results locally.',
            },
            {
              icon: FileText,
              title: 'Client-Side PDF Reports',
              desc: 'Generate clean, structured PDF reports with indicators, feature metrics, and bilingual safety advice.',
            },
            {
              icon: BookOpen,
              title: 'Security Awareness Hub',
              desc: 'Beginner-friendly guides on homograph attacks, QR phishing, URL spoofing, and safe browsing.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="pg-card-hover p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#14213D]">{title}</h3>
              <p className="text-sm text-[#64748B] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works & ML Pipeline */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="pg-card p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#14213D]">How It Works</h2>
          <div className="space-y-4">
            {[
              {
                step: '01',
                title: 'Validate & Safely Normalize',
                text: 'Rejects dangerous schemes (javascript:, data:, file:) and malformed hostnames before parsing.',
              },
              {
                step: '02',
                title: 'Extract 20 URL-Only Features',
                text: 'Computes structural signals including length, subdomains, digits, IP hostnames, encoding, and keywords.',
              },
              {
                step: '03',
                title: 'Browser Random Forest Inference',
                text: 'Evaluates all 50 exported decision trees in JavaScript and averages leaf probabilities.',
              },
              {
                step: '04',
                title: 'Risk Assessment & Explanation',
                text: 'Maps scores into Low, Medium, High, or Uncertain categories with perturbation-based explanations.',
              },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-lg bg-[#14213D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#14213D]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pg-card p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[#14213D]">
              Cybersecurity Awareness &amp; Best Practices
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Automated detection works best alongside informed browsing habits. Phishing
              campaigns frequently abuse urgency, lookalike domains, and shortened links.
            </p>
            <ul className="space-y-2.5 pt-2">
              {[
                'HTTPS alone does not guarantee legitimacy—phishing sites also use TLS certificates.',
                'Always inspect the root domain right before the first single slash (/).',
                'Watch for Punycode (xn--) or lookalike characters in banking and payment links.',
                'Enable phishing-resistant two-factor authentication on critical accounts.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-sm text-[#172033]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/awareness" className="pg-btn-secondary">
              Explore Security Guide
            </Link>
            <Link to="/dashboard" className="pg-btn-primary">
              Open Security Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
