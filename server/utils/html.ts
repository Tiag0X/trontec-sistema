import type { ProposalData } from '../types.ts';

export const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const listItems = (items: unknown) => {
  if (!Array.isArray(items)) return '';
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
};

export const svgDataUri = (title: string, subtitle: string, fromColor: string, toColor: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${fromColor}" />
          <stop offset="100%" stop-color="${toColor}" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#g)" />
      <circle cx="1260" cy="210" r="180" fill="rgba(255,255,255,0.12)" />
      <circle cx="320" cy="720" r="230" fill="rgba(255,255,255,0.08)" />
      <text x="80" y="140" fill="#ffffff" font-size="56" font-family="Segoe UI, Arial, sans-serif" font-weight="700">${title}</text>
      <text x="80" y="200" fill="rgba(255,255,255,0.9)" font-size="30" font-family="Segoe UI, Arial, sans-serif">${subtitle}</text>
    </svg>`,
  )}`;

export const renderImage = (src: string, fallback: string, alt: string, className: string) =>
  `<img src="${src}" alt="${escapeHtml(alt)}" class="${className}" loading="eager" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallback}'" />`;

export const buildProposalHtml = (proposal: ProposalData) => {
  const stats = (Array.isArray(proposal.presentation?.stats) ? proposal.presentation.stats : [])
    .map((stat) => `<div class="stat"><span class="stat-value">${escapeHtml(stat.value)}</span><span class="stat-label">${escapeHtml(stat.label)}</span></div>`)
    .join('');
  const heroImageSrc = 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000';
  const sectionImageSrc = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1600';
  const heroFallback = svgDataUri('Trontec', 'Segurança e tecnologia para condomínios', '#0f172a', '#334155');
  const sectionFallback = svgDataUri('Operação monitorada', 'Padronização e performance', '#1d4ed8', '#0f172a');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(proposal.meta.pdfFileName)}</title>
  <style>
    :root {
      --brand-blue: #6284DF;
      --brand-yellow: #E9B906;
      --brand-dark: #101010;
      --text: #1f2937;
      --muted: #4b5563;
      --border: #e5e7eb;
      --paper: #f8fafc;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, Segoe UI, Roboto, Arial, sans-serif;
      color: var(--text);
      background: #fff;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      page-break-after: always;
      break-after: page;
      min-height: 100vh;
      padding: 28mm 16mm 20mm 16mm;
    }
    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .hero {
      background: linear-gradient(160deg, var(--brand-dark), #1f2937);
      color: #fff;
      position: relative;
      overflow: hidden;
    }
    .hero::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      z-index: 1;
    }
    .hero-content {
      position: relative;
      z-index: 2;
    }
    .hero-media {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: 0;
    }
    .hero h1 {
      margin: 0 0 10px 0;
      font-size: 36px;
      line-height: 1.2;
    }
    .badge {
      display: inline-block;
      background: rgba(98, 132, 223, 0.2);
      color: var(--brand-blue);
      border: 1px solid rgba(98, 132, 223, 0.5);
      border-radius: 999px;
      padding: 6px 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .04em;
      font-size: 12px;
      margin-bottom: 18px;
    }
    .highlight { color: var(--brand-yellow); }
    .subtitle { color: #cbd5e1; font-size: 18px; margin: 0; }
    h2 {
      margin: 0 0 10px 0;
      font-size: 30px;
      line-height: 1.2;
      color: var(--brand-dark);
    }
    .body { color: var(--muted); margin: 0 0 20px 0; }
    .muted { color: var(--muted); }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-top: 16px;
    }
    .stat {
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      background: #fff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .stat-value {
      display: block;
      font-size: 24px;
      font-weight: 800;
      color: var(--brand-blue);
      line-height: 1.1;
    }
    .stat-label {
      display: block;
      font-size: 12px;
      color: var(--muted);
      margin-top: 4px;
    }
    .card {
      border: 1px solid var(--border);
      border-radius: 14px;
      background: #fff;
      padding: 16px;
      margin-top: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .section-image {
      width: 100%;
      height: 220px;
      object-fit: cover;
      border-radius: 14px;
      margin-top: 12px;
      display: block;
      border: 1px solid var(--border);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .paper { background: var(--paper); }
    ul {
      margin: 0;
      padding-left: 22px;
      color: var(--muted);
    }
    li { margin: 8px 0; break-inside: avoid; }
    .two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .investment {
      background: var(--brand-dark);
      color: #fff;
    }
    .investment h2 { color: #fff; }
    .kpi {
      background: #111827;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,.15);
      padding: 16px;
      margin-top: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .kpi-label {
      color: #93c5fd;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: .06em;
      font-weight: 700;
      margin-bottom: 6px;
      display: block;
    }
    .kpi-value {
      font-size: 28px;
      font-weight: 800;
      line-height: 1.15;
      color: #fff;
      display: block;
    }
    .footer-contact {
      border-top: 1px solid var(--border);
      padding-top: 18px;
      margin-top: 18px;
      font-size: 14px;
    }
    @media print {
      .page { min-height: auto; }
    }
  </style>
</head>
<body>
  <section class="page hero">
    ${renderImage(heroImageSrc, heroFallback, 'Hero image', 'hero-media')}
    <div class="hero-content">
      <div class="badge">${escapeHtml(proposal.hero.badge)}</div>
      <h1>${escapeHtml(proposal.hero.titlePrefix)} <span class="highlight">${escapeHtml(proposal.hero.titleHighlight)}</span></h1>
      <p class="subtitle">${escapeHtml(proposal.hero.subtitle)}</p>
    </div>
  </section>

  <section class="page">
    <h2>${escapeHtml(proposal.presentation.title)}</h2>
    <p class="body">${escapeHtml(proposal.presentation.body)}</p>
    <div class="stats">${stats}</div>
  </section>

  <section class="page paper">
    <h2>${escapeHtml(proposal.solution.title)}</h2>
    <p class="body">${escapeHtml(proposal.solution.body)}</p>
    ${renderImage(sectionImageSrc, sectionFallback, 'Security operations image', 'section-image')}
    <div class="card">
      <h3>${escapeHtml(proposal.understanding.title)}</h3>
      <p class="body">${escapeHtml(proposal.understanding.body)}</p>
    </div>
  </section>

  <section class="page">
    <h2>${escapeHtml(proposal.scope.title)}</h2>
    <p class="body">${escapeHtml(proposal.scope.subtitle)}</p>
    <div class="card">
      <ul>${listItems(proposal.scope.items)}</ul>
    </div>
    <div class="card">
      <h3>${escapeHtml(proposal.differentials.title)}</h3>
      <p class="body">${escapeHtml(proposal.differentials.body)}</p>
      <ul>${listItems(proposal.differentials.items)}</ul>
    </div>
  </section>

  <section class="page paper">
    <h2>${escapeHtml(proposal.benefits.title)}</h2>
    <p class="body">${escapeHtml(proposal.benefits.subtitle)}</p>
    <div class="card">
      <ul>${listItems(proposal.benefits.items)}</ul>
    </div>
    <div class="two-col">
      <div class="card">
        <h3>${escapeHtml(proposal.responsibilities.trontecTitle)}</h3>
        <p class="body">${escapeHtml(proposal.responsibilities.trontecBody)}</p>
      </div>
      <div class="card">
        <h3>${escapeHtml(proposal.responsibilities.clientTitle)}</h3>
        <p class="body">${escapeHtml(proposal.responsibilities.clientBody)}</p>
      </div>
    </div>
  </section>

  <section class="page investment">
    <h2>${escapeHtml(proposal.investment.title)}</h2>
    <div class="kpi">
      <span class="kpi-label">${escapeHtml(proposal.investment.timelineTitle)}</span>
      <span class="kpi-value">${escapeHtml(proposal.investment.timelineValue)}</span>
      <span class="muted">${escapeHtml(proposal.investment.timelineDetails)}</span>
    </div>
    <div class="kpi">
      <span class="kpi-label">${escapeHtml(proposal.investment.monthlyLabel)}</span>
      <span class="kpi-value">${escapeHtml(proposal.investment.monthlyValue)}</span>
    </div>
    <div class="kpi">
      <span class="kpi-label">${escapeHtml(proposal.investment.setupLabel)}</span>
      <span class="kpi-value">${escapeHtml(proposal.investment.setupValue)}</span>
    </div>
    <div class="card" style="margin-top:16px;background:#fff;color:#111827;">
      <h3>${escapeHtml(proposal.investment.conditionsTitle)}</h3>
      <p class="body">${escapeHtml(proposal.investment.conditionsBody)}</p>
    </div>
  </section>

  <section class="page">
    <p class="muted">${escapeHtml(proposal.closing.validityLabel)}</p>
    <h2>${escapeHtml(proposal.closing.title)}</h2>
    <p class="body">${escapeHtml(proposal.closing.body)}</p>
    <div class="card">
      <h3>${escapeHtml(proposal.closing.ctaTitle)}</h3>
      <p class="body">${escapeHtml(proposal.closing.ctaBody)}</p>
      <p><a href="${escapeHtml(proposal.closing.ctaUrl)}">${escapeHtml(proposal.closing.ctaLabel)}</a></p>
    </div>
    <div class="footer-contact">
      <strong>${escapeHtml(proposal.closing.contactTitle)}</strong><br />
      ${escapeHtml(proposal.closing.contactName)}<br />
      ${escapeHtml(proposal.closing.contactEmail)}<br />
      ${escapeHtml(proposal.closing.contactPhone)}
    </div>
  </section>
</body>
</html>`;
};
