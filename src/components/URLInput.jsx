import { useState } from 'react';
import { Search, ClipboardPaste, X, AlertCircle, Sparkles } from 'lucide-react';

const EXAMPLE_URLS = [
  { label: 'Legitimate (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Phishing' },
  { label: 'Legitimate (GitHub)', url: 'https://github.com/login' },
  {
    label: 'Suspicious Pattern (IP + Login)',
    url: 'http://192.168.45.12/secure-login/verify-account/update.php?session=99182',
  },
  {
    label: 'Suspicious Pattern (Subdomains + @)',
    url: 'http://paypal.com.verify-user-session.example-security-check.com/login@confirm',
  },
];

export default function URLInput({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  error = null,
  compact = false,
}) {
  const [clipboardError, setClipboardError] = useState(null);

  const handlePaste = async () => {
    setClipboardError(null);
    if (!navigator?.clipboard?.readText) {
      setClipboardError('Clipboard paste is not supported in this browser context.');
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
      }
    } catch {
      setClipboardError('Clipboard permission denied. Please paste using Ctrl+V.');
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleFormSubmit} className="space-y-3">
        <div
          className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white border rounded-xl p-2 shadow-card transition-colors focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20 ${
            error ? 'border-[#DC2626]' : 'border-[#E2E8F0]'
          }`}
        >
          <div className="relative flex-1 flex items-center">
            <Search className="w-5 h-5 text-[#64748B] ml-2.5 shrink-0" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Enter a URL to inspect (e.g., https://example.com/login)"
              aria-label="URL to scan"
              autoComplete="off"
              spellCheck="false"
              className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base text-[#172033] placeholder-[#94A3B8] focus:outline-none"
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Clear URL input"
                className="p-1.5 mr-1 rounded-md text-[#64748B] hover:text-[#172033] hover:bg-[#F7F9FC]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePaste}
              title="Paste URL from clipboard"
              className="pg-btn-secondary py-2.5 px-3 text-xs sm:text-sm"
            >
              <ClipboardPaste className="w-4 h-4 text-[#64748B]" />
              <span className="hidden sm:inline">Paste</span>
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="pg-btn-primary py-2.5 px-5 flex-1 sm:flex-initial"
            >
              {isLoading ? 'Analyzing...' : 'Scan Now'}
            </button>
          </div>
        </div>

        {(error || clipboardError) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs sm:text-sm text-[#B91C1C]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error || clipboardError}</span>
          </div>
        )}

        {!compact && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              Try an example:
            </span>
            {EXAMPLE_URLS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => onChange(ex.url)}
                className="text-xs px-2.5 py-1 rounded-md bg-white border border-[#E2E8F0] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
