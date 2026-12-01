import { AlertTriangle, ShieldCheck } from 'lucide-react';

/**
 * Safely renders a URL with character-level and domain-level highlighting
 * using pure React nodes (never innerHTML / dangerouslySetInnerHTML).
 */
export default function AnalysisCard({ normalizedUrl, domain, isPunycode }) {
  let schemePart = '';
  let hostPart = domain || '';
  let restPart = '';

  try {
    const parsed = new URL(normalizedUrl);
    schemePart = `${parsed.protocol}//`;
    hostPart = parsed.host;
    restPart = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    restPart = normalizedUrl;
  }

  const renderHighlightedChars = (text) =>
    text.split('').map((ch, idx) => {
      const isSuspiciousChar = ch === '@' || ch === '%' || ch === '-';
      if (isSuspiciousChar) {
        return (
          <span
            key={idx}
            className="bg-[#FEF3C7] text-[#B45309] font-bold px-0.5 rounded"
            title={`Special character: ${ch}`}
          >
            {ch}
          </span>
        );
      }
      return <span key={idx}>{ch}</span>;
    });

  return (
    <div className="pg-card p-5 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-sm font-semibold text-[#14213D]">
          URL Structural &amp; Character Inspection
        </h3>
        {isPunycode ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] px-2.5 py-1 rounded-full">
            <AlertTriangle className="w-3.5 h-3.5" />
            Punycode / IDN Warning (xn--)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            ASCII Hostname
          </span>
        )}
      </div>

      <div className="rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] p-3.5 font-mono text-xs sm:text-sm break-all leading-relaxed">
        <span className="text-[#64748B]">{schemePart}</span>
        <span className="bg-[#EFF6FF] text-[#1D4ED8] font-semibold px-1 py-0.5 rounded border border-[#BFDBFE]">
          {renderHighlightedChars(hostPart)}
        </span>
        <span className="text-[#334155]">{renderHighlightedChars(restPart)}</span>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#EFF6FF] border border-[#BFDBFE]" />
          Highlighted Domain / Host
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#FEF3C7] border border-[#FDE68A]" />
          Special / Obfuscation Characters (@, %, -)
        </span>
      </div>
    </div>
  );
}
