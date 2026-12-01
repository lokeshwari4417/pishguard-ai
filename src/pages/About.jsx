import { Cpu, Layers, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="pg-card p-6 sm:p-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
          Final-Year Computer Science Engineering Project
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-[#14213D]">
          PhishGuard AI — AI-Powered Phishing Website Detection System
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#64748B] leading-relaxed">
          A privacy-preserving, zero-backend cybersecurity web application that executes a
          Scikit-learn Random Forest classifier directly inside the user&apos;s browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="pg-card p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-[#14213D]">Abstract</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Phishing websites remain one of the most prevalent vectors for credential theft and
            financial fraud. PhishGuard AI addresses this challenge by extracting 20 lexical and
            structural URL-only features and running an exported Random Forest ensemble entirely
            client-side in JavaScript, eliminating external API latency, server hosting costs,
            and privacy exposure.
          </p>
        </div>

        <div className="pg-card p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-[#14213D]">Problem Statement</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Traditional blocklists fail against newly registered zero-day phishing URLs, while
            cloud-based scanners require transmitting potentially sensitive URLs to third-party
            servers and incur ongoing backend infrastructure costs.
          </p>
        </div>

        <div className="pg-card p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-[#14213D]">Proposed Solution &amp; Objectives</h2>
          <ul className="text-sm text-[#475569] space-y-1.5 list-disc list-inside">
            <li>Train and benchmark Logistic Regression, Decision Tree, and Random Forest on PhiUSIIL.</li>
            <li>Prevent domain leakage using deduplication and StratifiedGroupKFold splitting.</li>
            <li>Export trained decision trees to JSON for deterministic browser-based inference.</li>
            <li>Provide Explainable AI (perturbation drivers), LocalStorage history, bulk CSV scanning, and PDF reports.</li>
          </ul>
        </div>

        <div className="pg-card p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-[#14213D]">Existing vs. Proposed System</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            <strong>Existing:</strong> Static blocklists or server-hosted Flask/Django APIs requiring
            databases and external network calls.
            <br />
            <strong>Proposed:</strong> Zero-database, static-hosted React + Tailwind + Recharts
            application where all ML inference, CSV batching, and PDF generation run locally in the
            browser.
          </p>
        </div>
      </div>

      {/* Architecture & Tech Stack */}
      <div className="pg-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#2563EB]" />
          <h2 className="text-lg font-bold text-[#14213D]">Architecture &amp; Technology Stack</h2>
        </div>

        <div className="rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] p-4 font-mono text-xs text-[#14213D] overflow-x-auto">
          React Frontend → URL Validation &amp; Normalization → JS 20-Feature Extractor → Exported Random Forest (50 Trees) → Risk Engine &amp; XAI → LocalStorage + PDF/CSV
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            ['Frontend', 'React 18 + Vite'],
            ['Styling', 'Tailwind CSS'],
            ['ML Training', 'Python + Scikit-learn'],
            ['Browser ML', 'Exported RF JSON'],
            ['Charts', 'Recharts'],
            ['Storage / PDF', 'LocalStorage + jsPDF'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-[#E2E8F0] p-3 bg-white">
              <p className="text-[#64748B] font-medium">{k}</p>
              <p className="text-[#14213D] font-semibold mt-0.5">{v}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Limitations & Future Enhancements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="pg-card p-6 space-y-2.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="text-base font-bold text-[#14213D]">Project Limitations</h2>
          </div>
          <ul className="text-sm text-[#475569] space-y-1.5 list-disc list-inside">
            <li>URL-only analysis cannot inspect webpage DOM, screenshots, or WHOIS domain age.</li>
            <li>Shortened URLs cannot be expanded without making external network requests.</li>
            <li>Browser LocalStorage history is local to the device and not synced across browsers.</li>
          </ul>
        </div>

        <div className="pg-card p-6 space-y-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
            <h2 className="text-base font-bold text-[#14213D]">Future Enhancements</h2>
          </div>
          <ul className="text-sm text-[#475569] space-y-1.5 list-disc list-inside">
            <li>Browser extension integration for real-time link hover warnings.</li>
            <li>Optional WebAssembly (ONNX Runtime Web) support for character-level CNN/transformer URL models.</li>
            <li>QR-code image decoding directly in the browser via Canvas API.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
