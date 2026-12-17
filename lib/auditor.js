const PAIN_PHRASES = [
  'never called back',
  'voicemail',
  'no answer',
  'hard to reach',
  'no response',
  'slow reply',
  'unanswered',
  'never returned',
  'couldn\'t get a hold',
];

export function auditBusinessSnapshot({ url = '', title = '', bodyText = '' } = {}) {
  const text = String(bodyText || '');
  const cleanName = String(title || '')
    .replace(/\s*[-–|]\s*Google Maps.*$/i, '')
    .trim();

  const ratingMatch = text.match(/\b([1-5]\.\d)\s*(?:stars?|\(\d[\d,]*\))/i) || text.match(/\b([1-5]\.\d)\b/);
  const reviewCountMatch = text.match(/\((\d[\d,]*)\)/) || text.match(/\b(\d[\d,]*)\s+reviews?\b/i);
  const phoneMatch = text.match(/(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  const websiteMatch = text.match(/\b((?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.(?:com|net|org|co|io|biz|pro|us)(?:\/[^\s]*)?)/i);

  const lowerText = text.toLowerCase();
  let matchedQuote = '';
  for (const phrase of PAIN_PHRASES) {
    const idx = lowerText.indexOf(phrase);
    if (idx !== -1) {
      const start = Math.max(0, idx - 35);
      const end = Math.min(text.length, idx + phrase.length + 55);
      matchedQuote = text.slice(start, end).replace(/\s+/g, ' ').trim();
      break;
    }
  }

  const googleRating = ratingMatch ? Number(ratingMatch[1]) : null;
  const reviewCount = reviewCountMatch ? Number(reviewCountMatch[1].replace(/,/g, '')) : null;
  const phone = phoneMatch ? phoneMatch[1].trim() : '';
  let website = websiteMatch ? websiteMatch[1].trim() : '';
  if (website && /google\.com/i.test(website)) website = '';

  const lead = {
    businessName: cleanName || 'Unknown Business',
    trade: '',
    city: '',
    phone,
    email: '',
    website,
    googleRating,
    reviewCount,
    missedCallQuote: matchedQuote,
    status: 'new',
    url: String(url || '').trim(),
    clippedAt: new Date().toISOString(),
  };

  lead.opportunityScore = computeOpportunityScore(lead);
  lead.painTags = buildPainTags(lead);
  return lead;
}

export function computeOpportunityScore(lead = {}) {
  let score = 0;
  if (lead.missedCallQuote) score += 25;
  if (lead.googleRating !== null && lead.googleRating >= 3.0 && lead.googleRating <= 4.6) score += 20;
  if (!lead.website) score += 20;
  if (lead.reviewCount !== null && lead.reviewCount < 100) score += 15;
  if (lead.phone) score += 20;
  return Math.min(100, score);
}

export function buildPainTags(lead = {}) {
  const tags = [];
  if (lead.missedCallQuote) tags.push('Missed-Call Pain');
  if (!lead.website) tags.push('No Website');
  if (lead.reviewCount !== null && lead.reviewCount < 100) tags.push('Low Reviews');
  if (lead.googleRating !== null && lead.googleRating <= 4.5) tags.push('Rating Gap');
  return tags;
}

function csvCell(val) {
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

export function toOutreachCsv(leads = []) {
  const headers = [
    'business_name',
    'trade',
    'city',
    'phone',
    'email',
    'website',
    'google_rating',
    'missed_call_review_quote',
    'opportunity_score',
    'status',
    'url',
  ];
  const lines = [headers.join(',')];
  for (const l of leads) {
    lines.push(
      [
        csvCell(l.businessName),
        csvCell(l.trade),
        csvCell(l.city),
        csvCell(l.phone),
        csvCell(l.email),
        csvCell(l.website),
        csvCell(l.googleRating ?? ''),
        csvCell(l.missedCallQuote),
        csvCell(l.opportunityScore ?? 0),
        csvCell(l.status || 'new'),
        csvCell(l.url),
      ].join(',')
    );
  }
  return lines.join('\n');
}

export function toMarkdownSummary(leads = []) {
  const lines = [
    '| Business | Score | Rating | Phone | Website | Pain Tags |',
    '|---|---|---|---|---|---|',
  ];
  for (const l of leads) {
    const safeName = String(l.businessName || '').replace(/\|/g, '-');
    const tags = Array.isArray(l.painTags) ? l.painTags.join(', ') : '';
    lines.push(
      `| ${safeName} | ${l.opportunityScore ?? 0}/100 | ${l.googleRating ?? '—'} | ${l.phone || '—'} | ${l.website || 'None'} | ${tags || '—'} |`
    );
  }
  return lines.join('\n');
}
