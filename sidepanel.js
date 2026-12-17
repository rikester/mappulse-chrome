import {
  auditBusinessSnapshot,
  computeOpportunityScore,
  buildPainTags,
  toOutreachCsv,
  toMarkdownSummary,
} from './lib/auditor.js';

const STORAGE_KEY = 'mappulse_leads_v1';
const PRO_KEY_STORAGE = 'mappulse_pro_v1';
const FREE_LIMIT = 15;

const auditBtn = document.getElementById('auditBtn');
const toggleAddBtn = document.getElementById('toggleAddBtn');
const manualForm = document.getElementById('manualForm');
const filterStatus = document.getElementById('filterStatus');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const copyMdBtn = document.getElementById('copyMdBtn');
const leadsList = document.getElementById('leadsList');
const quotaPill = document.getElementById('quotaPill');
const statusMsg = document.getElementById('statusMsg');
const proStatus = document.getElementById('proStatus');
const proKeyInput = document.getElementById('proKeyInput');
const unlockProBtn = document.getElementById('unlockProBtn');

let leads = [];
let isPro = false;

function showStatus(text) {
  statusMsg.textContent = text;
  statusMsg.hidden = false;
  setTimeout(() => {
    statusMsg.hidden = true;
  }, 2400);
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadState() {
  const data = await chrome.storage.local.get([STORAGE_KEY, PRO_KEY_STORAGE]);
  leads = Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
  isPro = Boolean(data[PRO_KEY_STORAGE]);
  render();
}

async function saveLeads() {
  await chrome.storage.local.set({ [STORAGE_KEY]: leads });
  render();
}

function render() {
  quotaPill.textContent = isPro ? `${leads.length} · PRO` : `${leads.length} / ${FREE_LIMIT} Free`;
  proStatus.textContent = isPro ? 'Pro Unlimited Unlocked ✓' : `Free tier: ${FREE_LIMIT} saved leads.`;

  const filter = filterStatus.value;
  const visible = filter === 'ALL' ? leads : leads.filter((l) => l.status === filter);

  if (!visible.length) {
    leadsList.innerHTML =
      '<div class="card" style="color:var(--muted);text-align:center;">Open any Google Maps business listing and click <strong>+ Audit &amp; Clip Listing</strong>.</div>';
    return;
  }

  leadsList.innerHTML = visible
    .map((l) => {
      const idx = leads.indexOf(l);
      const tagsHtml = (l.painTags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
      const meta = [
        l.googleRating ? `${l.googleRating}★` : '',
        l.phone || '',
        l.website || 'No Website',
      ]
        .filter(Boolean)
        .join(' · ');

      return `
        <div class="item">
          <div class="item-top">
            <strong>${escapeHtml(l.businessName)}</strong>
            <span class="score-badge">${l.opportunityScore ?? 0}/100</span>
          </div>
          <div class="meta">${escapeHtml(meta)}</div>
          ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ''}
          ${l.missedCallQuote ? `<div class="meta">"${escapeHtml(l.missedCallQuote)}"</div>` : ''}
          <div class="item-controls">
            <select data-idx="${idx}" class="status-sel" style="width:auto;">
              ${['new', 'contacted', 'replied', 'won']
                .map((st) => `<option value="${st}" ${l.status === st ? 'selected' : ''}>${st}</option>`)
                .join('')}
            </select>
            <button type="button" class="del-btn" data-del="${idx}">Remove</button>
          </div>
        </div>
      `;
    })
    .join('');

  leadsList.querySelectorAll('.status-sel').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const idx = Number(sel.dataset.idx);
      if (leads[idx]) {
        leads[idx].status = sel.value;
        await saveLeads();
      }
    });
  });

  leadsList.querySelectorAll('.del-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.del);
      leads.splice(idx, 1);
      await saveLeads();
    });
  });
}

auditBtn.addEventListener('click', async () => {
  if (!isPro && leads.length >= FREE_LIMIT) {
    showStatus(`Free limit (${FREE_LIMIT}) reached. Export CSV or unlock Pro.`);
    return;
  }
  auditBtn.disabled = true;
  auditBtn.textContent = 'Auditing...';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      showStatus('No active tab.');
      return;
    }

    let bodyText = '';
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => (document.body ? document.body.innerText.slice(0, 15000) : ''),
      });
      bodyText = res?.[0]?.result || '';
    } catch {
      bodyText = '';
    }

    const lead = auditBusinessSnapshot({
      url: tab.url || '',
      title: tab.title || 'Local Business',
      bodyText,
    });

    leads.unshift(lead);
    await saveLeads();
    showStatus(`Audited: ${lead.opportunityScore}/100`);
  } catch (err) {
    showStatus(`Audit failed: ${err.message}`);
  } finally {
    auditBtn.disabled = false;
    auditBtn.textContent = '+ Audit & Clip Listing';
  }
});

toggleAddBtn.addEventListener('click', () => {
  manualForm.hidden = !manualForm.hidden;
});

manualForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isPro && leads.length >= FREE_LIMIT) {
    showStatus(`Free limit (${FREE_LIMIT}) reached.`);
    return;
  }
  const lead = {
    businessName: document.getElementById('mName').value.trim(),
    trade: document.getElementById('mTrade').value.trim(),
    city: document.getElementById('mCity').value.trim(),
    phone: document.getElementById('mPhone').value.trim(),
    email: '',
    website: document.getElementById('mWebsite').value.trim(),
    googleRating: null,
    reviewCount: null,
    missedCallQuote: document.getElementById('mQuote').value.trim(),
    status: 'new',
    url: '',
    clippedAt: new Date().toISOString(),
  };
  lead.opportunityScore = computeOpportunityScore(lead);
  lead.painTags = buildPainTags(lead);
  leads.unshift(lead);
  manualForm.reset();
  manualForm.hidden = true;
  await saveLeads();
  showStatus('Lead saved.');
});

filterStatus.addEventListener('change', render);

exportCsvBtn.addEventListener('click', () => {
  const csv = toOutreachCsv(leads);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mappulse-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showStatus('Exported CSV.');
});

copyMdBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(toMarkdownSummary(leads));
  showStatus('Copied Markdown!');
});

unlockProBtn.addEventListener('click', async () => {
  const key = proKeyInput.value.trim();
  if (key.startsWith('MP-PRO-') && key.length >= 12) {
    isPro = true;
    await chrome.storage.local.set({ [PRO_KEY_STORAGE]: key });
    render();
    showStatus('Pro unlocked!');
  } else {
    showStatus('Enter a valid MP-PRO-... key.');
  }
});

void loadState();
