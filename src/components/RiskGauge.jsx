export default function RiskGauge({ score = 0, classification = 'Low Risk' }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 78;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const palette = {
    'Low Risk': { stroke: '#16A34A', text: 'text-[#16A34A]', bg: 'bg-[#DCFCE7]' },
    'Medium Risk': { stroke: '#F59E0B', text: 'text-[#D97706]', bg: 'bg-[#FEF3C7]' },
    'High Risk': { stroke: '#DC2626', text: 'text-[#DC2626]', bg: 'bg-[#FEE2E2]' },
    Uncertain: { stroke: '#64748B', text: 'text-[#64748B]', bg: 'bg-[#F1F5F9]' },
  };

  const color = palette[classification] || palette.Uncertain;

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-52 h-28 flex items-end justify-center">
        <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke={color.stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 450ms ease-out' }}
          />
        </svg>

        <div className="absolute bottom-1 flex flex-col items-center">
          <span className={`text-4xl font-extrabold tracking-tight ${color.text}`}>
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
            Risk Score / 100
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-[#64748B]">
        <span>0 (Low)</span>
        <span className="text-[#CBD5E1]">•</span>
        <span>30 (Medium)</span>
        <span className="text-[#CBD5E1]">•</span>
        <span>70+ (High)</span>
      </div>
    </div>
  );
}
