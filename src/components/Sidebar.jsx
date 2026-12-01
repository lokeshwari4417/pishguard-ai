import { NavLink } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  ScanSearch,
  FileSpreadsheet,
  History,
  ShieldAlert,
  BarChart3,
  Info,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/scanner', label: 'URL Scanner', icon: ScanSearch },
  { to: '/bulk-scanner', label: 'Bulk CSV Scanner', icon: FileSpreadsheet },
  { to: '/history', label: 'Scan History', icon: History },
  { to: '/awareness', label: 'Security Awareness', icon: ShieldAlert },
  { to: '/model-performance', label: 'Model Performance', icon: BarChart3 },
  { to: '/about', label: 'About Project', icon: Info },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#14213D]/30 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-20 h-screen lg:h-[calc(100vh-4rem)] w-64 bg-white border-r border-[#E2E8F0] flex flex-col justify-between transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto">
          <div className="flex items-center justify-between lg:hidden mb-4 pb-3 border-b border-[#E2E8F0]">
            <span className="font-bold text-sm text-[#14213D]">Navigation</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F7F9FC]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Workspace
          </p>

          <nav className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#2563EB] font-semibold'
                      : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F7F9FC]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E2E8F0] bg-[#F7F9FC]/60">
          <div className="rounded-lg bg-white border border-[#E2E8F0] p-3">
            <p className="text-xs font-semibold text-[#14213D]">Privacy Guarantee</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
              Submitted URLs are analyzed locally in your browser. Nothing is sent to external servers or visited.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
