import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E2E8F0] bg-white px-4 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#14213D] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#14213D]">PhishGuard AI</p>
            <p className="text-xs text-[#64748B]">
              Client-side ML phishing detection • Zero database • Zero external APIs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
          <Link to="/scanner" className="hover:text-[#2563EB] transition-colors">
            URL Scanner
          </Link>
          <Link to="/awareness" className="hover:text-[#2563EB] transition-colors">
            Security Awareness
          </Link>
          <Link to="/model-performance" className="hover:text-[#2563EB] transition-colors">
            Model Metrics
          </Link>
          <Link to="/about" className="hover:text-[#2563EB] transition-colors">
            About Project
          </Link>
        </div>
      </div>
    </footer>
  );
}
