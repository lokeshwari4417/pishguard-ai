import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, Database, CheckCircle2, Info } from 'lucide-react';
import modelMetrics from '../data/modelMetrics.json';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { formatNumber, formatPercent } from '../utils/formatters';
import { FEATURE_LABELS } from '../ml/featureExtractor';

export default function ModelPerformance() {
  if (!modelMetrics || !modelMetrics.evaluated) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Model evaluation not yet completed."
        description="Run the Python training pipeline (python training/train_model.py) to generate evaluation metrics and confusion matrices."
      />
    );
  }

  const { dataset, selectedModel, bestByF1, selectedMetrics, modelComparison, featureImportance } =
    modelMetrics;
  const cm = selectedMetrics.confusion_matrix;

  const comparisonChartData = modelComparison.map((m) => ({
    name: m.name,
    Accuracy: Number((m.accuracy * 100).toFixed(2)),
    Precision: Number((m.precision * 100).toFixed(2)),
    Recall: Number((m.recall * 100).toFixed(2)),
    'F1-Score': Number((m.f1_score * 100).toFixed(2)),
  }));

  const topFeatures = (featureImportance || []).slice(0, 12).map((f) => ({
    name: FEATURE_LABELS[f.feature] || f.feature,
    importance: Number((f.importance * 100).toFixed(2)),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14213D]">Model Performance &amp; Evaluation</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Actual Scikit-learn test-set evaluation metrics generated from the{' '}
          <strong>{dataset.name}</strong> ({dataset.license}).
        </p>
      </div>

      {/* Dataset & Selection Notice */}
      <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#1E3A8A]">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <p>
            <strong>Deployed Model:</strong> {selectedModel} (50 trees, max depth 14) for
            ensemble stability and smooth probability calibration.{' '}
            {bestByF1 !== selectedModel && (
              <span>
                Note: <strong>{bestByF1}</strong> achieved the highest single-model F1-score (
                {formatPercent(
                  modelComparison.find((m) => m.name === bestByF1)?.f1_score
                )}
                ) on this domain-grouped split.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Accuracy"
          value={formatPercent(selectedMetrics.accuracy)}
          subtitle={`Test samples: ${formatNumber(dataset.test_samples)}`}
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          title="Precision"
          value={formatPercent(selectedMetrics.precision)}
          subtitle={`FPR: ${formatPercent(selectedMetrics.false_positive_rate)}`}
          icon={BarChart3}
          tone="green"
        />
        <StatCard
          title="Recall"
          value={formatPercent(selectedMetrics.recall)}
          subtitle={`FNR: ${formatPercent(selectedMetrics.false_negative_rate)}`}
          icon={BarChart3}
          tone="amber"
        />
        <StatCard
          title="F1-Score"
          value={formatPercent(selectedMetrics.f1_score)}
          subtitle={`Train samples: ${formatNumber(dataset.train_samples)}`}
          icon={Database}
          tone="blue"
        />
      </div>

      {/* Algorithm Comparison + Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="pg-card p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-[#14213D]">
            Algorithm Comparison (Held-Out Test Set)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            StratifiedGroupKFold split by root domain (zero domain overlap between train and test)
          </p>

          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#172033' }} />
                <YAxis domain={[85, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Accuracy" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Precision" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Recall" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="F1-Score" fill="#14213D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confusion Matrix */}
        <div className="pg-card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#14213D]">
              Confusion Matrix ({selectedModel})
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Evaluated on {formatNumber(dataset.test_samples)} unseen URLs
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 my-5">
            <div className="rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] p-4 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#15803D]">True Negative</p>
              <p className="text-xl font-extrabold text-[#14532D] mt-1">
                {formatNumber(cm.tn)}
              </p>
              <p className="text-[11px] text-[#166534] mt-0.5">Legit → Legit</p>
            </div>
            <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] p-4 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#B45309]">False Positive</p>
              <p className="text-xl font-extrabold text-[#78350F] mt-1">
                {formatNumber(cm.fp)}
              </p>
              <p className="text-[11px] text-[#92400E] mt-0.5">Legit → Phish</p>
            </div>
            <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-4 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#B91C1C]">False Negative</p>
              <p className="text-xl font-extrabold text-[#7F1D1D] mt-1">
                {formatNumber(cm.fn)}
              </p>
              <p className="text-[11px] text-[#991B1B] mt-0.5">Phish → Legit</p>
            </div>
            <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#1D4ED8]">True Positive</p>
              <p className="text-xl font-extrabold text-[#1E3A8A] mt-1">
                {formatNumber(cm.tp)}
              </p>
              <p className="text-[11px] text-[#1E40AF] mt-0.5">Phish → Phish</p>
            </div>
          </div>

          <div className="text-xs text-[#64748B] border-t border-[#E2E8F0] pt-3 space-y-1">
            <p>
              Dataset: <strong>{formatNumber(dataset.deduplicated_rows)}</strong> deduplicated URLs
            </p>
            <p>
              Train / Test Split: <strong>{formatNumber(dataset.train_samples)}</strong> /{' '}
              <strong>{formatNumber(dataset.test_samples)}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Global Feature Importance */}
      <div className="pg-card p-6">
        <h2 className="text-base font-semibold text-[#14213D]">
          Global Random Forest Feature Importance (%)
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Gini importance across the training corpus (individual predictions are explained via local perturbation).
        </p>

        <div className="h-80 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topFeatures} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis
                type="category"
                dataKey="name"
                width={175}
                tick={{ fontSize: 11, fill: '#172033' }}
              />
              <Tooltip />
              <Bar dataKey="importance" name="Importance (%)" fill="#2563EB" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
