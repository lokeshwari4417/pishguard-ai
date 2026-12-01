import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTime } from './formatters';

/**
 * Build a client-side jsPDF document for a PhishGuard AI scan report.
 * Separated from downloadPdfReport so it can be verified in automated tests.
 */
export function buildPdfDocument(report) {
  if (!report) {
    throw new Error('No analysis report provided for PDF generation.');
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  let y = 44;

  // Header Banner
  doc.setFillColor(20, 33, 61); // #14213D Dark Navy
  doc.rect(0, 0, pageWidth, 78, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('PhishGuard AI', margin, 34);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(191, 219, 254);
  doc.text('URL Security & Phishing Risk Analysis Report', margin, 52);
  doc.text(`Generated: ${formatDateTime(report.timestamp)}`, pageWidth - margin, 52, {
    align: 'right',
  });

  y = 102;

  // Summary Box (dynamically sized so long URLs never clip)
  const badgeColors = {
    'High Risk': [220, 38, 38],
    'Medium Risk': [245, 158, 11],
    'Low Risk': [22, 163, 74],
    Uncertain: [100, 116, 139],
  };
  const [r, g, b] = badgeColors[report.classification] || [100, 116, 139];

  const wrappedUrl = doc.splitTextToSize(
    `Normalized URL: ${report.normalizedUrl || ''}`,
    pageWidth - margin * 2 - 28
  );
  const urlLineCount = Math.max(1, wrappedUrl.length);
  const summaryBoxHeight = 76 + urlLineCount * 13;

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(247, 249, 252);
  doc.roundedRect(margin, y, pageWidth - margin * 2, summaryBoxHeight, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(23, 32, 51);
  doc.text('Classification:', margin + 14, y + 24);

  doc.setTextColor(r, g, b);
  doc.setFontSize(13);
  doc.text(`${report.classification} (Risk Score: ${report.riskScore}/100)`, margin + 102, y + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Domain: ${report.domain || ''}`, margin + 14, y + 44);
  doc.text(
    `Model Output: ${report.modelPrediction || ''} (Raw Score: ${report.rawModelScore} | Consensus: ${report.modelConfidence}%)`,
    margin + 14,
    y + 60
  );
  doc.text(wrappedUrl, margin + 14, y + 76);

  y += summaryBoxHeight + 18;

  // Explanation Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(20, 33, 61);
  doc.text('Model & Risk Explanation', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const expLines = doc.splitTextToSize(report.explanation || '', pageWidth - margin * 2);
  doc.text(expLines, margin, y);
  y += expLines.length * 13 + 14;

  // Indicator Table
  if (y > pageHeight - 160) {
    doc.addPage();
    y = 44;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(20, 33, 61);
  doc.text('Security Indicator Breakdown', margin, y);
  y += 8;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Indicator', 'Result', 'Why It Matters']],
    body: (report.indicators || []).map((ind) => [
      ind.label,
      ind.statusText,
      ind.whyItMatters,
    ]),
    styles: { fontSize: 8.5, cellPadding: 5, textColor: [23, 32, 51] },
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 120, fontStyle: 'bold' },
      1: { cellWidth: 75 },
      2: { cellWidth: 'auto' },
    },
  });

  y = (doc.lastAutoTable?.finalY ?? y + 60) + 18;

  // Feature Analysis Table
  if (y > pageHeight - 160) {
    doc.addPage();
    y = 44;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(20, 33, 61);
  doc.text('Extracted URL Features', margin, y);
  y += 8;

  const featureRows = [];
  const feats = report.features || [];
  for (let i = 0; i < feats.length; i += 2) {
    const left = feats[i];
    const right = feats[i + 1];
    featureRows.push([
      left ? left.label : '',
      left ? String(left.value) : '',
      right ? right.label : '',
      right ? String(right.value) : '',
    ]);
  }

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Feature', 'Value', 'Feature', 'Value']],
    body: featureRows,
    styles: { fontSize: 8.5, cellPadding: 4.5, textColor: [23, 32, 51] },
    headStyles: { fillColor: [20, 33, 61], textColor: [255, 255, 255] },
  });

  y = (doc.lastAutoTable?.finalY ?? y + 60) + 18;
  if (y > pageHeight - 140) {
    doc.addPage();
    y = 44;
  }

  // Safety Recommendations
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(20, 33, 61);
  doc.text('Safety Recommendations', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const recs = report.recommendations?.en || [];
  recs.forEach((rec) => {
    const lines = doc.splitTextToSize(`• ${rec}`, pageWidth - margin * 2);
    if (y + lines.length * 13 > pageHeight - 60) {
      doc.addPage();
      y = 44;
    }
    doc.text(lines, margin, y);
    y += lines.length * 13 + 3;
  });

  y += 10;
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 44;
  }
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const discLines = doc.splitTextToSize(report.disclaimer || '', pageWidth - margin * 2);
  doc.text(discLines, margin, y);

  return doc;
}

/**
 * Generate and download a professional client-side PDF security report.
 */
export function downloadPdfReport(report) {
  const doc = buildPdfDocument(report);
  const safeDomain = (report.domain || 'url').replace(/[^a-zA-Z0-9.-]/g, '_');
  doc.save(`PhishGuard_Report_${safeDomain}.pdf`);
}

export function formatReportAsText(report) {
  if (!report) return '';
  const indicatorLines = (report.indicators || [])
    .map((i) => `- ${i.label}: ${i.statusText}`)
    .join('\n');
  const recLines = (report.recommendations?.en || []).map((r) => `- ${r}`).join('\n');

  return [
    '=== PhishGuard AI — URL Security Report ===',
    `Scan Date: ${formatDateTime(report.timestamp)}`,
    `Submitted URL: ${report.submittedUrl}`,
    `Normalized URL: ${report.normalizedUrl}`,
    `Domain: ${report.domain}`,
    `Classification: ${report.classification}`,
    `Risk Score: ${report.riskScore}/100`,
    `ML Model Prediction: ${report.modelPrediction} (Raw: ${report.rawModelScore}, Consensus: ${report.modelConfidence}%)`,
    '',
    'Explanation:',
    report.explanation,
    '',
    'Security Indicators:',
    indicatorLines,
    '',
    'Recommendations:',
    recLines,
    '',
    `Disclaimer: ${report.disclaimer}`,
  ].join('\n');
}

export function exportBulkResultsCsv(rows) {
  const headers = [
    'Submitted URL',
    'Valid',
    'Domain',
    'Risk Score',
    'Classification',
    'Model Prediction',
    'Error',
  ];

  const escapeCell = (val) => {
    let str = String(val ?? '');
    // Prevent CSV formula injection in spreadsheet applications
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.submittedUrl,
        r.valid ? 'Yes' : 'No',
        r.domain || '',
        r.valid ? r.riskScore : '',
        r.valid ? r.classification : 'Invalid URL',
        r.valid ? r.modelPrediction : '',
        r.error || '',
      ]
        .map(escapeCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `phishguard_bulk_scan_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
