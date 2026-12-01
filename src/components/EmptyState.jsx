import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="pg-card p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#14213D]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#64748B] max-w-md">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="pg-btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="pg-btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
