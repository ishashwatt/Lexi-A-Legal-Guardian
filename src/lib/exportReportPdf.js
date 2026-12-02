// src/lib/exportReportPdf.js
// Generates a clean, official A4 PDF report from a Lexi contract analysis object.

export async function exportOfficialReportPDF(analysis) {
  const jspdfMod = await import('jspdf');
  const jsPDF = jspdfMod.jsPDF || jspdfMod.default;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 18;
  let y = 0;

  const COLORS = {
    emerald: [4, 90, 56],
    vermilion: [227, 66, 34],
    amber: [180, 110, 10],
    ivory: [249, 235, 215],
    sand: [242, 226, 201],
    dark: [28, 38, 33],
    muted: [95, 108, 100],
    border: [215, 205, 188]
  };

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > bottomLimit) {
      pdf.addPage();
      y = 20;
    }
  };

  const drawSectionTitle = (title) => {
    ensureSpace(14);
    y += 4;
    pdf.setDrawColor(...COLORS.emerald);
    pdf.setLineWidth(0.5);
    pdf.line(margin, y + 6.5, pageWidth - margin, y + 6.5);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(...COLORS.emerald);
    pdf.text(title.toUpperCase(), margin, y + 4.5);
    y += 11;
  };

  const writeWrappedText = (text, x, maxWidth, fontSize = 9.5, color = COLORS.dark, lineHeight = 4.6, bold = false) => {
    if (!text) return;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(String(text), maxWidth);
    lines.forEach((line) => {
      ensureSpace(lineHeight + 2);
      pdf.text(line, x, y);
      y += lineHeight;
    });
  };

  // ===== 1. OFFICIAL HEADER BANNER =====
  pdf.setFillColor(...COLORS.emerald);
  pdf.rect(0, 0, pageWidth, 34, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(...COLORS.ivory);
  pdf.text('LEXI  |  OFFICIAL CONTRACT ANALYSIS REPORT', margin, 12);

  pdf.setFontSize(18);
  const docTitle = analysis.metadata?.fileName?.replace(/\.[^/.]+$/, '') || 'Legal Document';
  const titleLines = pdf.splitTextToSize(docTitle, contentWidth - 45);
  pdf.text(titleLines[0] || 'Legal Document', margin, 22);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(
    `Type: ${analysis.documentType || 'Agreement'}   |   Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`,
    margin,
    29
  );

  // Risk Score Pill in Header
  const riskScore = Math.round(analysis.overallRiskScore || 0);
  const riskLevel = analysis.riskLevel || (riskScore >= 66 ? 'High' : riskScore >= 33 ? 'Medium' : 'Low');
  const riskColor = riskScore >= 66 ? COLORS.vermilion : riskScore >= 33 ? COLORS.amber : [16, 130, 82];

  pdf.setFillColor(...COLORS.ivory);
  pdf.roundedRect(pageWidth - margin - 38, 8, 38, 19, 3, 3, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.setTextColor(...riskColor);
  pdf.text(`${riskScore}/100`, pageWidth - margin - 19, 17.5, { align: 'center' });
  pdf.setFontSize(7.5);
  pdf.text(`${riskLevel.toUpperCase()} RISK`, pageWidth - margin - 19, 23.5, { align: 'center' });

  y = 42;

  // ===== 2. EXECUTIVE SUMMARY & VERDICT =====
  const summaryText = analysis.executiveSummary || analysis.summary || 'No summary provided.';
  const verdictText = analysis.finalVerdict?.recommendation || 'Review Carefully';
  const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 10);
  const boxHeight = Math.max(24, 14 + summaryLines.length * 4.5);

  ensureSpace(boxHeight + 4);
  pdf.setFillColor(...COLORS.sand);
  pdf.setDrawColor(...COLORS.border);
  pdf.roundedRect(margin, y, contentWidth, boxHeight, 2.5, 2.5, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(...COLORS.emerald);
  pdf.text(`RECOMMENDATION: ${verdictText.toUpperCase()}`, margin + 5, y + 6.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9.2);
  pdf.setTextColor(...COLORS.dark);
  pdf.text(summaryLines, margin + 5, y + 12.5);
  y += boxHeight + 5;

  // Parties & Dates metadata row if available
  const metaParts = [];
  if (analysis.parties?.length) metaParts.push(`Parties: ${analysis.parties.join(', ')}`);
  if (analysis.effectiveDate && analysis.effectiveDate !== 'Not specified') metaParts.push(`Effective: ${analysis.effectiveDate}`);
  if (analysis.expirationDate && analysis.expirationDate !== 'Not specified') metaParts.push(`Expires: ${analysis.expirationDate}`);
  if (metaParts.length > 0) {
    writeWrappedText(metaParts.join('   |   '), margin, contentWidth, 8.5, COLORS.muted, 4.2);
    y += 2;
  }

  // ===== 3. RISK CATEGORY BREAKDOWN =====
  if (analysis.riskCategories) {
    drawSectionTitle('1. Risk Category Breakdown');
    const categories = [
      ['Financial Risk', analysis.riskCategories.financial ?? 0],
      ['Legal Risk', analysis.riskCategories.legal ?? 0],
      ['Operational Risk', analysis.riskCategories.operational ?? 0],
      ['Reputational Risk', analysis.riskCategories.reputational ?? 0],
      ['Compliance Risk', analysis.riskCategories.compliance ?? 0]
    ];

    categories.forEach(([label, val]) => {
      ensureSpace(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...COLORS.dark);
      pdf.text(label, margin, y + 4);

      // Bar track
      const barX = margin + 44;
      const barW = contentWidth - 64;
      pdf.setFillColor(...COLORS.sand);
      pdf.roundedRect(barX, y + 1.2, barW, 3.5, 1.5, 1.5, 'F');

      const barColor = val >= 66 ? COLORS.vermilion : val >= 33 ? COLORS.amber : COLORS.emerald;
      pdf.setFillColor(...barColor);
      pdf.roundedRect(barX, y + 1.2, Math.max(2, (barW * Math.min(100, val)) / 100), 3.5, 1.5, 1.5, 'F');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...barColor);
      pdf.text(`${val}/100`, pageWidth - margin, y + 4, { align: 'right' });
      y += 7;
    });
  }

  // ===== 4. FLAGGED CLAUSES =====
  if (analysis.flaggedClauses?.length > 0) {
    drawSectionTitle('2. Clause-by-Clause Review');
    analysis.flaggedClauses.forEach((clause, idx) => {
      const sev = (clause.severity || 'warning').toUpperCase();
      const sevColor = sev === 'CRITICAL' ? COLORS.vermilion : sev === 'WARNING' ? COLORS.amber : COLORS.emerald;

      ensureSpace(18);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(...sevColor);
      pdf.text(`[${sev}]`, margin, y + 4);

      pdf.setTextColor(...COLORS.dark);
      const headerTitle = `${idx + 1}. ${clause.title || 'Clause'}${clause.location ? ` (${clause.location})` : ''}`;
      pdf.text(headerTitle, margin + 22, y + 4);
      y += 6.5;

      if (clause.description) {
        writeWrappedText(clause.description, margin + 4, contentWidth - 4, 9, COLORS.dark, 4.3);
      }
      if (clause.recommendation) {
        writeWrappedText(`Advice: ${clause.recommendation}`, margin + 4, contentWidth - 4, 8.8, COLORS.emerald, 4.2, true);
      }
      y += 2.5;
    });
  }

  // ===== 5. RECOMMENDED ACTIONS & NEGOTIATION POINTS =====
  if (analysis.actionItems?.length > 0 || analysis.negotiationPoints?.length > 0) {
    drawSectionTitle('3. Recommended Actions & Negotiation Points');
    (analysis.actionItems || []).forEach((item, idx) => {
      if (!item?.action) return;
      ensureSpace(12);
      writeWrappedText(
        `${idx + 1}. [${(item.priority || 'Medium').toUpperCase()}] ${item.action}`,
        margin,
        contentWidth,
        9.2,
        COLORS.dark,
        4.4,
        true
      );
      if (item.reason) {
        writeWrappedText(item.reason, margin + 5, contentWidth - 5, 8.8, COLORS.muted, 4.2);
      }
      y += 1.5;
    });

    if (analysis.negotiationPoints?.length > 0) {
      y += 2;
      writeWrappedText('Key Points to Negotiate:', margin, contentWidth, 9.5, COLORS.emerald, 4.5, true);
      analysis.negotiationPoints.forEach((pt) => {
        if (typeof pt === 'string' && pt.trim()) {
          writeWrappedText(`- ${pt}`, margin + 4, contentWidth - 4, 9, COLORS.dark, 4.3);
        }
      });
    }
  }

  // ===== 6. OBLIGATIONS & KEY DATES =====
  if (analysis.obligations?.length > 0 || analysis.keyDates?.length > 0) {
    drawSectionTitle('4. Obligations & Key Dates');
    (analysis.obligations || []).forEach((ob) => {
      writeWrappedText(
        `- ${ob.party ? `${ob.party}: ` : ''}${ob.obligation} (Due: ${ob.dueDate || 'Ongoing'}, ${ob.frequency || 'Ongoing'})`,
        margin,
        contentWidth,
        9,
        COLORS.dark,
        4.3
      );
    });
    (analysis.keyDates || []).forEach((kd) => {
      writeWrappedText(
        `- ${kd.date || 'TBD'} [${kd.type || 'Milestone'}]: ${kd.event}`,
        margin,
        contentWidth,
        9,
        COLORS.dark,
        4.3
      );
    });
  }

  // ===== 7. PROTECTIVE PROVISIONS & MISSING CLAUSES =====
  if (analysis.positiveProvisions?.length > 0 || analysis.missingClauses?.length > 0) {
    drawSectionTitle('5. Protective & Missing Provisions');
    (analysis.positiveProvisions || []).forEach((pos) => {
      writeWrappedText(`+ ${pos.title}: ${pos.benefit}`, margin, contentWidth, 9, COLORS.emerald, 4.3);
    });
    (analysis.missingClauses || []).forEach((miss) => {
      writeWrappedText(`! Missing - ${miss.clause}: ${miss.suggestion || miss.importance}`, margin, contentWidth, 9, COLORS.vermilion, 4.3);
    });
  }

  // ===== 8. OFFICIAL FOOTER ON EVERY PAGE =====
  const totalPages = pdf.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(...COLORS.border);
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(...COLORS.muted);
    pdf.text(
      'Generated by Lexi AI Contract Analyzer  |  For informational purposes only — not legal advice.',
      margin,
      pageHeight - 8
    );
    pdf.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const safeName = docTitle.replace(/[^a-zA-Z0-9_-]+/g, '_');
  const fileName = `Lexi_Official_Report_${safeName}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(fileName);
}


export async function exportDetailedSummaryPDF({ detailedSummary, fileName = 'Legal Document' }) {
  const jspdfMod = await import('jspdf');
  const jsPDF = jspdfMod.jsPDF || jspdfMod.default;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 18;
  let y = 0;

  const COLORS = {
    emerald: [4, 90, 56],
    ivory: [249, 235, 215],
    dark: [28, 38, 33],
    muted: [95, 108, 100],
    border: [215, 205, 188]
  };

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > bottomLimit) {
      pdf.addPage();
      y = 20;
    }
  };

  // Official Emerald Header Banner
  pdf.setFillColor(...COLORS.emerald);
  pdf.rect(0, 0, pageWidth, 32, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(...COLORS.ivory);
  pdf.text('LEXI  |  PLAIN-ENGLISH LEGAL SUMMARY', margin, 11);

  const cleanDocTitle = (fileName || 'Legal Document').replace(/\.[^/.]+$/, '');
  pdf.setFontSize(17);
  const titleLines = pdf.splitTextToSize(cleanDocTitle, contentWidth);
  pdf.text(titleLines[0] || 'Legal Document', margin, 21);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(
    `Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
    margin,
    27.5
  );

  y = 42;

  const cleanText = String(detailedSummary || '')
    .replace(/\*\*/g, '')
    .replace(/\r\n/g, '\n');

  const lines = cleanText.split('\n');

  lines.forEach((rawLine) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y += 2.5;
      return;
    }

    const isHeading =
      (/^[A-Z0-9\s:&,\-]{4,80}$/.test(trimmed) && /[A-Z]/.test(trimmed)) ||
      trimmed.startsWith('SECTION') ||
      trimmed.startsWith('WHAT THIS') ||
      trimmed.startsWith('THE PEOPLE') ||
      trimmed.startsWith('IMPORTANT DATES') ||
      trimmed.startsWith('MONEY') ||
      trimmed.startsWith('YOUR RIGHTS') ||
      trimmed.startsWith('KEY THINGS') ||
      trimmed.startsWith('LEGAL JARGON');

    if (isHeading) {
      ensureSpace(14);
      y += 3;
      pdf.setDrawColor(...COLORS.emerald);
      pdf.setLineWidth(0.4);
      pdf.line(margin, y + 5.5, pageWidth - margin, y + 5.5);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(...COLORS.emerald);
      const headingLines = pdf.splitTextToSize(trimmed, contentWidth);
      pdf.text(headingLines[0], margin, y + 3.5);
      y += 9.5;
      return;
    }

    const isBullet = /^[•\-\*]/.test(trimmed);
    const textBody = isBullet ? `- ${trimmed.replace(/^[•\-\*]\s*/, '')}` : trimmed;
    const xPos = isBullet ? margin + 4 : margin;
    const maxW = isBullet ? contentWidth - 4 : contentWidth;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...COLORS.dark);

    const wrapped = pdf.splitTextToSize(textBody, maxW);
    wrapped.forEach((line) => {
      ensureSpace(5.5);
      pdf.text(line, xPos, y);
      y += 4.9;
    });
    y += 1.2;
  });

  // Official Footer on every page
  const totalPages = pdf.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(...COLORS.border);
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(...COLORS.muted);
    pdf.text(
      'Generated by Lexi AI Contract Analyzer  |  For informational purposes only — not legal advice.',
      margin,
      pageHeight - 8
    );
    pdf.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const safeName = cleanDocTitle.replace(/[^a-zA-Z0-9_-]+/g, '_');
  const outName = `Lexi_Detailed_Summary_${safeName}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(outName);
}
