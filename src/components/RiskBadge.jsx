export function RiskBadge({ classification }) {
  const styles = {
    'Low Risk': 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    'Medium Risk': 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    'High Risk': 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
    Uncertain: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
  };

  const cls = styles[classification] || styles.Uncertain;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {classification}
    </span>
  );
}

export default RiskBadge;
