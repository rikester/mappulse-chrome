import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditBusinessSnapshot,
  computeOpportunityScore,
  toOutreachCsv,
  toMarkdownSummary,
} from '../lib/auditor.js';

test('audits Google Maps listing and detects missed-call pain + high opportunity score', () => {
  const lead = auditBusinessSnapshot({
    url: 'https://www.google.com/maps/place/Summit+Handyman',
    title: 'Summit Handyman - Google Maps',
    bodyText: [
      'Summit Handyman',
      '4.2 (48)',
      '(512) 555-0199',
      'Reviews:',
      'Great work once they arrive, but called twice and never called back for days.',
    ].join('\n'),
  });

  assert.equal(lead.businessName, 'Summit Handyman');
  assert.equal(lead.googleRating, 4.2);
  assert.equal(lead.reviewCount, 48);
  assert.equal(lead.phone, '(512) 555-0199');
  assert.equal(lead.website, '');
  assert.match(lead.missedCallQuote, /never called back/i);
  assert.equal(lead.opportunityScore, 100);
  assert.ok(lead.painTags.includes('Missed-Call Pain'));
  assert.ok(lead.painTags.includes('No Website'));
});

test('exports RFC-4180 CSV and Markdown summary', () => {
  const leads = [
    {
      businessName: 'Apex "Pro" Wash',
      trade: 'pressure washing',
      city: 'Austin TX',
      phone: '(512) 555-0100',
      email: '',
      website: 'apexwash.com',
      googleRating: 4.3,
      missedCallQuote: 'went to voicemail',
      opportunityScore: 65,
      status: 'new',
      painTags: ['Missed-Call Pain'],
      url: 'https://maps.google.com/?q=apex',
    },
  ];
  const csv = toOutreachCsv(leads);
  assert.match(csv, /^business_name,trade,city/);
  assert.match(csv, /"Apex ""Pro"" Wash"/);

  const md = toMarkdownSummary(leads);
  assert.match(md, /\| Apex "Pro" Wash \| 65\/100 \| 4\.3 \|/);
});

test('computes partial score when only phone is present', () => {
  assert.equal(computeOpportunityScore({ phone: '555-1234', googleRating: null, reviewCount: null }), 40);
});
