import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function IndicatorTable({ indicators = [] }) {
  const renderIcon = (polarity) => {
    if (polarity === 'safe') return <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />;
    if (polarity === 'danger') return <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />;
    return <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />;
  };

  const getBadgeClass = (polarity) => {
    if (polarity === 'safe') return 'bg-[#DCFCE7] text-[#15803D]';
    if (polarity === 'danger') return 'bg-[#FEE2E2] text-[#B91C1C]';
    return 'bg-[#FEF3C7] text-[#B45309]';
  };

  return (
    <div className="pg-card overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#14213D]">
            Heuristic URL Indicators
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Rule-based structural checks shown alongside the Random Forest ML prediction.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F7F9FC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              <th className="py-3 px-5">Indicator</th>
              <th className="py-3 px-5">Result</th>
              <th className="py-3 px-5">Why It Matters</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-sm">
            {indicators.map((item) => (
              <tr key={item.id} className="hover:bg-[#F7F9FC]/70 transition-colors">
                <td className="py-3.5 px-5 font-medium text-[#172033] whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {renderIcon(item.polarity)}
                    <span>{item.label}</span>
                  </div>
                </td>
                <td className="py-3.5 px-5 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${getBadgeClass(
                      item.polarity
                    )}`}
                  >
                    {item.statusText}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {item.whyItMatters}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
