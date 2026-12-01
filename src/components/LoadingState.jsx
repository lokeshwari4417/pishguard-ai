export default function LoadingState({ message = 'Running browser-based ML analysis...' }) {
  return (
    <div className="pg-card p-6 space-y-4 animate-pulse" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-[#14213D]">{message}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 bg-[#F1F5F9] rounded-lg" />
        <div className="h-24 bg-[#F1F5F9] rounded-lg" />
        <div className="h-24 bg-[#F1F5F9] rounded-lg" />
      </div>
    </div>
  );
}
