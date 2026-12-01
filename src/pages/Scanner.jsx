import { useState } from 'react';
import URLInput from '../components/URLInput';
import LoadingState from '../components/LoadingState';
import { ReportView } from './AnalysisReport';
import { analyzeUrl } from '../ml/prediction';
import { saveScanRecord } from '../utils/storage';

export default function Scanner() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [storageWarning, setStorageWarning] = useState(null);

  const handleScan = (targetUrl) => {
    setError(null);
    setStorageWarning(null);
    setIsLoading(true);

    try {
      const result = analyzeUrl(targetUrl);
      if (!result.ok) {
        setError(result.error);
        setReport(null);
        setIsLoading(false);
        return;
      }

      const saved = saveScanRecord(result);
      if (!saved.ok && saved.error) {
        setStorageWarning(saved.error);
      } else if (saved.warning) {
        setStorageWarning(saved.warning);
      }

      setReport(saved.record || result);
    } catch {
      setError('Unexpected prediction error. Please verify the URL format and try again.');
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14213D]">URL Security Scanner</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Analyze any URL locally using 20 structural features and our exported Random Forest model.
        </p>
      </div>

      <div className="pg-card p-6">
        <URLInput
          value={url}
          onChange={(val) => {
            setUrl(val);
            if (error) setError(null);
          }}
          onSubmit={handleScan}
          isLoading={isLoading}
          error={error}
        />
      </div>

      {storageWarning && (
        <div className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 text-sm text-[#92400E]">
          {storageWarning}
        </div>
      )}

      {isLoading && <LoadingState />}
      {!isLoading && report && <ReportView report={report} />}
    </div>
  );
}
