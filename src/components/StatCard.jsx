export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'bg-[#EFF6FF] text-[#2563EB]',
    red: 'bg-[#FEE2E2] text-[#DC2626]',
    amber: 'bg-[#FEF3C7] text-[#D97706]',
    green: 'bg-[#DCFCE7] text-[#16A34A]',
    slate: 'bg-[#F1F5F9] text-[#475569]',
  };

  return (
    <div className="pg-card-hover p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{title}</p>
        <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14213D]">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tones[tone] || tones.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
