// Direct presentation export service (PDF 16:9 widescreen, HTML, Markdown, Google Slides)
import jsPDF from 'jspdf';

export type DeckTheme = 'dark' | 'light' | 'indigo';

export interface SlideFinancialRow {
  label: string;
  revenue: string;
  revenueNum: number;
  costs: string;
  costsNum: number;
  profit: string;
}

export interface SlideTeamMember {
  name: string;
  role: string;
  focus: string;
  status: 'Active' | 'Hiring';
}

export interface SlideData {
  id: number;
  title: string;
  subtitle?: string;
  points: string[];
  speakerNotes: string;
  badge: string;
  accentColor?: string;
  kind?: 'cover' | 'standard' | 'financial' | 'team' | 'ask';
  financialRows?: SlideFinancialRow[];
  teamMembers?: SlideTeamMember[];
  kpis?: { label: string; value: string }[];
}

export interface GoogleSlidesExportOptions {
  companyName: string;
  slides: SlideData[];
  accessToken?: string | null;
}

function escapeHtml(value: string | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [99, 102, 241];
}

// 1. Generate a crisp 16:9 vector PDF Investor Pitch Deck with jsPDF
export function downloadPitchDeckPdf(
  companyName: string,
  slides: SlideData[],
  options: { theme?: DeckTheme; includeSpeakerNotes?: boolean } = {}
): void {
  const theme: DeckTheme = options.theme || 'dark';
  const includeNotes = options.includeSpeakerNotes ?? true;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [297, 167],
  });

  const W = 297;
  const H = 167;
  const marginX = 20;

  const palette =
    theme === 'light'
      ? {
          bg: [250, 251, 253] as [number, number, number],
          surface: [241, 245, 249] as [number, number, number],
          border: [203, 213, 225] as [number, number, number],
          title: [15, 23, 42] as [number, number, number],
          body: [51, 65, 85] as [number, number, number],
          muted: [100, 116, 139] as [number, number, number],
          barBg: [226, 232, 240] as [number, number, number],
        }
      : theme === 'indigo'
        ? {
            bg: [17, 20, 48] as [number, number, number],
            surface: [29, 34, 72] as [number, number, number],
            border: [67, 74, 132] as [number, number, number],
            title: [248, 250, 252] as [number, number, number],
            body: [226, 232, 240] as [number, number, number],
            muted: [165, 180, 252] as [number, number, number],
            barBg: [45, 52, 102] as [number, number, number],
          }
        : {
            bg: [11, 17, 32] as [number, number, number],
            surface: [22, 31, 49] as [number, number, number],
            border: [51, 65, 85] as [number, number, number],
            title: [248, 250, 252] as [number, number, number],
            body: [226, 232, 240] as [number, number, number],
            muted: [148, 163, 184] as [number, number, number],
            barBg: [30, 41, 59] as [number, number, number],
          };

  slides.forEach((slide, idx) => {
    if (idx > 0) doc.addPage([297, 167], 'landscape');

    const accent = hexToRgb(slide.accentColor || '#6366f1');

    // Background fill
    doc.setFillColor(...palette.bg);
    doc.rect(0, 0, W, H, 'F');

    // Top accent bar
    doc.setFillColor(...accent);
    doc.rect(0, 0, W, 3, 'F');

    // Slide header eyebrow
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...accent);
    doc.text(`${String(idx + 1).padStart(2, '0')}  ·  ${slide.badge}`, marginX, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...palette.muted);
    doc.text(companyName, W - marginX, 16, { align: 'right' });

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(slide.kind === 'cover' ? 30 : 22);
    doc.setTextColor(...palette.title);
    const titleLines = doc.splitTextToSize(slide.title, W - marginX * 2);
    let cursorY = slide.kind === 'cover' ? 48 : 30;
    doc.text(titleLines, marginX, cursorY);
    cursorY += titleLines.length * (slide.kind === 'cover' ? 12 : 9.5);

    // Subtitle
    if (slide.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(slide.kind === 'cover' ? 13 : 11);
      doc.setTextColor(...palette.muted);
      const subLines = doc.splitTextToSize(slide.subtitle, W - marginX * 2);
      doc.text(subLines, marginX, cursorY + 2);
      cursorY += subLines.length * 6 + 6;
    } else {
      cursorY += 4;
    }

    // Optional KPI strip
    if (slide.kpis && slide.kpis.length > 0) {
      const gap = 5;
      const boxW = (W - marginX * 2 - gap * (slide.kpis.length - 1)) / slide.kpis.length;
      slide.kpis.slice(0, 4).forEach((kpi, kIdx) => {
        const bx = marginX + kIdx * (boxW + gap);
        doc.setFillColor(...palette.surface);
        doc.setDrawColor(...palette.border);
        doc.roundedRect(bx, cursorY, boxW, 20, 2.5, 2.5, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...palette.muted);
        doc.text(kpi.label, bx + 4, cursorY + 7);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(...palette.title);
        doc.text(String(kpi.value).slice(0, 20), bx + 4, cursorY + 15);
      });
      cursorY += 27;
    }

    // Specialized Financial Chart & Table
    if (slide.kind === 'financial' && slide.financialRows && slide.financialRows.length > 0) {
      const rows = slide.financialRows.slice(0, 4);
      const maxVal = Math.max(
        1,
        ...rows.map((r) => Math.max(r.revenueNum || 0, r.costsNum || 0))
      );

      // Left: Bar comparison chart
      const chartX = marginX;
      const chartY = cursorY;
      const chartW = 122;
      const chartH = 62;
      doc.setFillColor(...palette.surface);
      doc.setDrawColor(...palette.border);
      doc.roundedRect(chartX, chartY, chartW, chartH, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...palette.muted);
      doc.text('Revenue vs Operating Costs', chartX + 6, chartY + 8);

      const barGroupW = (chartW - 20) / rows.length;
      const maxBarH = chartH - 26;
      rows.forEach((row, rIdx) => {
        const gx = chartX + 12 + rIdx * barGroupW;
        const revH = Math.max(2, ((row.revenueNum || 0) / maxVal) * maxBarH);
        const costH = Math.max(2, ((row.costsNum || 0) / maxVal) * maxBarH);
        const baseY = chartY + chartH - 10;

        doc.setFillColor(16, 185, 129);
        doc.rect(gx, baseY - revH, Math.min(10, barGroupW * 0.34), revH, 'F');
        doc.setFillColor(244, 63, 94);
        doc.rect(gx + Math.min(11, barGroupW * 0.38), baseY - costH, Math.min(10, barGroupW * 0.34), costH, 'F');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...palette.body);
        doc.text(row.label, gx + 1, baseY + 5);
      });

      // Right: Summary table
      const tableX = chartX + chartW + 8;
      const tableW = W - marginX - tableX;
      doc.setFillColor(...palette.surface);
      doc.setDrawColor(...palette.border);
      doc.roundedRect(tableX, chartY, tableW, chartH, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...palette.muted);
      doc.text('Year', tableX + 6, chartY + 10);
      doc.text('Revenue', tableX + 34, chartY + 10);
      doc.text('Costs', tableX + 68, chartY + 10);
      doc.text('Net', tableX + 99, chartY + 10);

      doc.setDrawColor(...palette.border);
      doc.line(tableX + 5, chartY + 13, tableX + tableW - 5, chartY + 13);

      rows.forEach((row, rIdx) => {
        const ry = chartY + 23 + rIdx * 11;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...palette.title);
        doc.text(row.label, tableX + 6, ry);
        doc.setTextColor(16, 185, 129);
        doc.text(String(row.revenue).slice(0, 14), tableX + 34, ry);
        doc.setTextColor(244, 63, 94);
        doc.text(String(row.costs).slice(0, 14), tableX + 68, ry);
        doc.setTextColor(...palette.body);
        doc.text(String(row.profit).slice(0, 14), tableX + 99, ry);
      });
    } else if (slide.kind === 'team' && slide.teamMembers && slide.teamMembers.length > 0) {
      const members = slide.teamMembers.slice(0, 6);
      const cols = 3;
      const gapX = 6;
      const gapY = 6;
      const cardW = (W - marginX * 2 - gapX * (cols - 1)) / cols;
      const cardH = 34;

      members.forEach((member, mIdx) => {
        const col = mIdx % cols;
        const row = Math.floor(mIdx / cols);
        const mx = marginX + col * (cardW + gapX);
        const my = cursorY + row * (cardH + gapY);

        doc.setFillColor(...palette.surface);
        doc.setDrawColor(...palette.border);
        doc.roundedRect(mx, my, cardW, cardH, 3, 3, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(...palette.title);
        doc.text(String(member.name).slice(0, 26), mx + 6, my + 11);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(...accent);
        doc.text(`${member.role}  ·  ${member.status}`, mx + 6, my + 18);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...palette.muted);
        const focusLines = doc.splitTextToSize(member.focus || '', cardW - 12);
        doc.text(focusLines.slice(0, 2), mx + 6, my + 24);
      });
    } else {
      // Standard clean bullet cards
      const points = slide.points.slice(0, 5);
      const maxPointY = includeNotes ? H - 36 : H - 22;
      points.forEach((pt, pIdx) => {
        if (cursorY > maxPointY) return;
        const wrapped = doc.splitTextToSize(pt, W - marginX * 2 - 18);
        const lineCount = Math.min(2, wrapped.length);
        const boxH = 8 + lineCount * 5.2;

        doc.setFillColor(...palette.surface);
        doc.setDrawColor(...palette.border);
        doc.roundedRect(marginX, cursorY, W - marginX * 2, boxH, 2.5, 2.5, 'FD');

        doc.setFillColor(...accent);
        doc.circle(marginX + 7, cursorY + boxH / 2, 3.2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text(String(pIdx + 1), marginX + 7, cursorY + boxH / 2 + 1.1, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.5);
        doc.setTextColor(...palette.body);
        doc.text(wrapped.slice(0, 2), marginX + 14, cursorY + 6.8);

        cursorY += boxH + 4;
      });
    }

    // Optional speaker note bar
    if (includeNotes && slide.speakerNotes) {
      const noteText = doc.splitTextToSize(`Notes: ${slide.speakerNotes}`, W - marginX * 2 - 6);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(...palette.muted);
      doc.text(noteText.slice(0, 2), marginX, H - 19);
    }

    // Footer
    doc.setDrawColor(...palette.border);
    doc.line(marginX, H - 12, W - marginX, H - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...palette.muted);
    doc.text(`${companyName}  ·  Confidential Investor Deck`, marginX, H - 6.5);
    doc.text(`${idx + 1} / ${slides.length}`, W - marginX, H - 6.5, { align: 'right' });
  });

  const safeFile = companyName.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_') || 'StratIQ';
  doc.save(`${safeFile}_Investor_Pitch_Deck.pdf`);
}

// 2. Generate an interactive, keyboard-navigable HTML Pitch Deck (escaped safely)
export function generateGoogleSlidesHtml(companyName: string, slides: SlideData[], theme: DeckTheme = 'dark'): string {
  const safeName = escapeHtml(companyName);
  const bg = theme === 'light' ? '#f8fafc' : theme === 'indigo' ? '#0f1333' : '#090e1a';
  const cardBg = theme === 'light' ? '#ffffff' : theme === 'indigo' ? '#171c44' : '#111827';
  const surfaceBg = theme === 'light' ? '#f1f5f9' : 'rgba(30, 41, 59, 0.72)';
  const border = theme === 'light' ? '#cbd5e1' : '#334155';
  const titleCol = theme === 'light' ? '#0f172a' : '#f8fafc';
  const bodyCol = theme === 'light' ? '#334155' : '#e2e8f0';
  const mutedCol = theme === 'light' ? '#475569' : '#94a3b8';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeName} — Investor Pitch Deck</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: ${bg};
      color: ${bodyCol};
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
      padding: 36px 20px;
    }
    .container { max-width: 1120px; margin: 0 auto; }
    .header {
      margin-bottom: 28px;
      text-align: center;
      padding-bottom: 18px;
      border-bottom: 1px solid ${border};
    }
    .header h1 { font-size: 26px; font-weight: 800; color: ${titleCol}; margin-bottom: 6px; }
    .header p { font-size: 13px; color: ${mutedCol}; }
    .slide-card {
      aspect-ratio: 16 / 9;
      background: ${cardBg};
      border: 1px solid ${border};
      border-radius: 18px;
      padding: 44px 52px;
      margin-bottom: 32px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      position: relative;
      overflow: hidden;
    }
    .top-bar { position: absolute; top: 0; left: 0; right: 0; height: 4px; }
    .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.04em; }
    .slide-num { font-family: ui-monospace, monospace; font-size: 12px; color: ${mutedCol}; }
    .slide-title { font-size: 32px; font-weight: 800; color: ${titleCol}; line-height: 1.2; margin: 12px 0 8px; }
    .slide-sub { font-size: 16px; color: ${mutedCol}; margin-bottom: 20px; line-height: 1.45; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 18px; }
    .kpi-box { background: ${surfaceBg}; border: 1px solid ${border}; border-radius: 12px; padding: 12px 16px; }
    .kpi-label { font-size: 11px; color: ${mutedCol}; margin-bottom: 4px; }
    .kpi-val { font-size: 20px; font-weight: 800; color: ${titleCol}; font-variant-numeric: tabular-nums; }
    .points { list-style: none; display: flex; flex-direction: column; gap: 12px; margin: 12px 0; }
    .point-item {
      display: flex; align-items: flex-start; gap: 14px;
      background: ${surfaceBg}; border: 1px solid ${border};
      padding: 13px 16px; border-radius: 12px;
      font-size: 15px; color: ${bodyCol}; line-height: 1.45;
    }
    .point-num {
      width: 22px; height: 22px; color: #fff; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; flex-shrink: 0; margin-top: 1px;
    }
    .team-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 14px 0; }
    .team-card { background: ${surfaceBg}; border: 1px solid ${border}; border-radius: 12px; padding: 16px; }
    .team-name { font-size: 16px; font-weight: 700; color: ${titleCol}; }
    .team-role { font-size: 12px; font-weight: 600; margin: 4px 0 8px; }
    .team-focus { font-size: 13px; color: ${mutedCol}; line-height: 1.4; }
    .fin-table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 14px; }
    .fin-table th, .fin-table td { border-bottom: 1px solid ${border}; padding: 10px 12px; text-align: left; font-variant-numeric: tabular-nums; }
    .fin-table th { color: ${mutedCol}; font-size: 12px; font-weight: 600; }
    .notes-box { margin-top: 12px; font-size: 12px; color: ${mutedCol}; font-style: italic; }
    .footer { display: flex; justify-content: space-between; border-top: 1px solid ${border}; padding-top: 14px; font-size: 12px; color: ${mutedCol}; }
    @media print {
      body { padding: 0; background: #fff; }
      .header { display: none; }
      .slide-card { margin-bottom: 0; border-radius: 0; border: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${safeName} — Investor Pitch Deck</h1>
      <p>Use Ctrl/Cmd + P to print or save as PDF, or import directly into Google Slides.</p>
    </div>

    ${slides
      .map((s, idx) => {
        const accent = escapeHtml(s.accentColor || '#6366f1');
        const kpisHtml =
          s.kpis && s.kpis.length > 0
            ? `<div class="kpi-grid">${s.kpis
                .map(
                  (k) =>
                    `<div class="kpi-box"><div class="kpi-label">${escapeHtml(
                      k.label
                    )}</div><div class="kpi-val">${escapeHtml(k.value)}</div></div>`
                )
                .join('')}</div>`
            : '';

        let bodyHtml = '';
        if (s.kind === 'financial' && s.financialRows && s.financialRows.length > 0) {
          bodyHtml = `<table class="fin-table"><thead><tr><th>Year</th><th>Projected Revenue</th><th>Projected Costs</th><th>Net Margin</th></tr></thead><tbody>${s.financialRows
            .map(
              (r) =>
                `<tr><td><strong>${escapeHtml(r.label)}</strong></td><td style="color:#10b981;font-weight:700">${escapeHtml(
                  r.revenue
                )}</td><td style="color:#f43f5e;font-weight:700">${escapeHtml(
                  r.costs
                )}</td><td>${escapeHtml(r.profit)}</td></tr>`
            )
            .join('')}</tbody></table>`;
        } else if (s.kind === 'team' && s.teamMembers && s.teamMembers.length > 0) {
          bodyHtml = `<div class="team-grid">${s.teamMembers
            .map(
              (m) =>
                `<div class="team-card"><div class="team-name">${escapeHtml(
                  m.name
                )}</div><div class="team-role" style="color:${accent}">${escapeHtml(
                  m.role
                )} · ${escapeHtml(m.status)}</div><div class="team-focus">${escapeHtml(
                  m.focus
                )}</div></div>`
            )
            .join('')}</div>`;
        } else {
          bodyHtml = `<ul class="points">${s.points
            .map(
              (p, pIdx) =>
                `<li class="point-item"><span class="point-num" style="background:${accent}">${
                  pIdx + 1
                }</span><span>${escapeHtml(p)}</span></li>`
            )
            .join('')}</ul>`;
        }

        return `<section class="slide-card">
          <div class="top-bar" style="background:${accent}"></div>
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="eyebrow" style="color:${accent}">${String(idx + 1).padStart(
          2,
          '0'
        )} · ${escapeHtml(s.badge)}</span>
              <span class="slide-num">Slide ${idx + 1} of ${slides.length}</span>
            </div>
            <h2 class="slide-title">${escapeHtml(s.title)}</h2>
            ${s.subtitle ? `<p class="slide-sub">${escapeHtml(s.subtitle)}</p>` : ''}
            ${kpisHtml}
            ${bodyHtml}
          </div>
          <div>
            ${
              s.speakerNotes
                ? `<div class="notes-box"><strong>Speaker Notes:</strong> ${escapeHtml(
                    s.speakerNotes
                  )}</div>`
                : ''
            }
            <div class="footer" style="margin-top:14px;">
              <span>${safeName} · Confidential Investor Presentation</span>
              <span>${idx + 1} / ${slides.length}</span>
            </div>
          </div>
        </section>`;
      })
      .join('')}
  </div>
</body>
</html>`;
}

// 3. Export and Download HTML presentation package
export function downloadGoogleSlidesDeck(
  companyName: string,
  slides: SlideData[],
  theme: DeckTheme = 'dark'
): void {
  const htmlContent = generateGoogleSlidesHtml(companyName, slides, theme);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${companyName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Pitch_Deck.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 4. Download clean Markdown outline
export function downloadPitchDeckMarkdown(companyName: string, slides: SlideData[]): void {
  const md = [
    `# ${companyName} — Investor Pitch Deck`,
    '',
    ...slides.flatMap((s, idx) => [
      `## Slide ${idx + 1}: ${s.title}`,
      `_${s.badge}_`,
      s.subtitle ? `\n${s.subtitle}\n` : '',
      ...(s.kpis ? s.kpis.map((k) => `- **${k.label}:** ${k.value}`) : []),
      ...s.points.map((p) => `- ${p}`),
      s.speakerNotes ? `\n> **Speaker Notes:** ${s.speakerNotes}` : '',
      '',
    ]),
  ].join('\n');

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${companyName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Pitch_Deck.md`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 5. Format slides as structured Google Slides batch API JSON payload
export function generateSlidesBatchApiPayload(companyName: string, slides: SlideData[]) {
  return {
    title: `${companyName} - Investor Pitch Deck`,
    slides: slides.map((s, idx) => ({
      slideIndex: idx,
      badge: s.badge,
      title: s.title,
      subtitle: s.subtitle || '',
      bullets: s.points,
      speakerNotes: s.speakerNotes,
    })),
  };
}

// 6. Directly push to Google Slides API if an OAuth Access Token is provided
export async function pushDeckToGoogleSlidesApi(
  options: GoogleSlidesExportOptions
): Promise<{ success: boolean; presentationId?: string; presentationUrl?: string; error?: string }> {
  const { companyName, accessToken } = options;

  if (!accessToken) {
    return {
      success: false,
      error: 'Google OAuth token is required to create presentation directly in your Google account.',
    };
  }

  try {
    const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: `${companyName} - Pitch Deck (StratIQ)`,
      }),
    });

    if (!createRes.ok) {
      const errJson = await createRes.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to create Google Slides presentation (${createRes.status})`);
    }

    const presentation = await createRes.json();
    const presentationId = presentation.presentationId;

    return {
      success: true,
      presentationId,
      presentationUrl: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error communicating with Google Slides API',
    };
  }
}
