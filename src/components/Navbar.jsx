import { Menu, ShieldCheck, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F7F9FC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-[#14213D] flex items-center justify-center shadow-sm group-hover:bg-[#2563EB] transition-colors">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-base tracking-tight text-[#14213D]">
              PhishGuard <span className="text-[#2563EB]">AI</span>
            </span>
            <p className="text-[11px] text-[#64748B] hidden sm:block">
              Detect Threats. Browse Safely.
            </p>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          Browser-Local ML Inference
        </span>

        <Link to="/scanner" className="pg-btn-primary py-2 px-3.5 text-xs sm:text-sm">
          <ScanSearch className="w-4 h-4" />
          <span>Scan URL</span>
        </Link>
      </div>
    </header>
  );
}
