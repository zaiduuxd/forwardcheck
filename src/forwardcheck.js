'use strict';

/*
  ForwardCheck core.
  Small on purpose: no dependencies, runs in Node and in the browser.
  The idea is simple. A rumour arrives, usually as a forwarded voice note.
  We write down exactly what was claimed, work out how risky it is to repeat,
  decide who can actually settle it, and keep receipts until there is a verdict
  a human editor is happy to put their name to.
*/

const VERDICTS = ['unverified', 'checking', 'confirmed', 'false', 'misleading', 'not-yet-verifiable'];
const CHANNELS = ['voice-note', 'forwarded-message', 'screenshot', 'phone-call', 'in-person', 'other'];

// Words that usually mean "if we get this wrong, someone could get hurt or
// make a bad decision fast". Not magic, just a sensible first sort.
const RISK_SIGNALS = [
  { pattern: /\b(closed|shut|evacuat\w*|flood\w*|fire|collapse\w*)\b/i, weight: 3, reason: 'safety or access claim' },
  { pattern: /\b(poison\w*|unsafe|contaminat\w*|outbreak|disease|hospital)\b/i, weight: 3, reason: 'health claim' },
  { pattern: /\b(today|tonight|now|urgent|immediately|breaking)\b/i, weight: 2, reason: 'time pressure in the claim' },
  { pattern: /\b(election|vote|ballot|polling)\b/i, weight: 3, reason: 'election claim' },
  { pattern: /\b(arrest\w*|killed|dead|attack\w*|weapon)\b/i, weight: 3, reason: 'violence or crime claim' },
  { pattern: /\b(free|grant|payment|bank|account|pin|password)\b/i, weight: 2, reason: 'money or scam risk' },
  { pattern: /\b(share|forward|send this|tell everyone)\b/i, weight: 1, reason: 'claim asks to be forwarded' },
];

let counter = 0;
function nextId(now) {
  counter += 1;
  return 'claim-' + now.getTime().toString(36) + '-' + counter;
}

function clean(value, fallback) {
  const text = String(value == null ? '' : value).trim();
  return text || fallback || '';
}

function createClaim(input) {
  const opts = input || {};
  const text = clean(opts.text);
  if (!text) throw new Error('A claim needs the actual words that were claimed.');
  const channel = CHANNELS.includes(opts.channel) ? opts.channel : 'other';
  const now = opts.receivedAt ? new Date(opts.receivedAt) : new Date();
  return {
    id: opts.id || nextId(now),
    text,
    transcript: clean(opts.transcript),
    channel,
    receivedFrom: clean(opts.receivedFrom, 'unknown'),
    receivedAt: now.toISOString(),
    location: clean(opts.location),
    verdict: 'unverified',
    evidence: [],
    contacts: [],
    assignee: clean(opts.assignee),
    history: [{ at: now.toISOString(), event: 'received', note: 'Claim logged as it arrived.' }],
  };
}

function scoreRisk(claim) {
  const haystack = [claim.text, claim.transcript].filter(Boolean).join(' ');
  let score = 0;
  const reasons = [];
  for (const signal of RISK_SIGNALS) {
    if (signal.pattern.test(haystack)) {
      score += signal.weight;
      reasons.push(signal.reason);
    }
  }
  if (claim.channel === 'voice-note') {
    score += 1;
    reasons.push('voice notes travel fast and are hard to search');
  }
  const level = score >= 6 ? 'high' : score >= 3 ? 'medium' : 'low';
  return { score, level, reasons };
}

// Pull out the bits an editor can actually check. Deliberately humble:
// it flags dates, times and named places for a human to confirm.
function extractCheckables(claim) {
  const text = [claim.text, claim.transcript].filter(Boolean).join(' ');
  const found = [];
  const times = text.match(/\b\d{1,2}(:\d{2})?\s?(am|pm)\b/gi) || [];
  times.forEach((t) => found.push({ kind: 'time', value: t }));
  const days = text.match(/\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi) || [];
  days.forEach((d) => found.push({ kind: 'day', value: d.toLowerCase() }));
  if (claim.location) found.push({ kind: 'place', value: claim.location });
  const quoted = text.match(/"([^"]{3,})"/g) || [];
  quoted.forEach((q) => found.push({ kind: 'quote', value: q.replace(/"/g, '') }));
  return found;
}

function logContact(claim, contact) {
  const entry = {
    who: clean(contact && contact.who),
    said: clean(contact && contact.said),
    at: (contact && contact.at) || new Date().toISOString(),
  };
  if (!entry.who) throw new Error('Say who was contacted. Receipts need names.');
  claim.contacts.push(entry);
  claim.history.push({ at: entry.at, event: 'contact', note: entry.who + ': ' + (entry.said || 'no answer yet') });
  if (claim.verdict === 'unverified') claim.verdict = 'checking';
  return claim;
}

function setVerdict(claim, verdict, opts) {
  if (!VERDICTS.includes(verdict)) throw new Error('Unknown verdict: ' + verdict);
  const options = opts || {};
  const evidence = Array.isArray(options.evidence) ? options.evidence.filter(Boolean) : [];
  const settled = ['confirmed', 'false', 'misleading'].includes(verdict);
  if (settled && evidence.length === 0 && claim.contacts.length === 0) {
    throw new Error('A settled verdict needs evidence or a logged source contact.');
  }
  claim.verdict = verdict;
  claim.evidence = evidence;
  claim.verdictNote = clean(options.note);
  claim.history.push({ at: new Date().toISOString(), event: 'verdict', note: verdict });
  return claim;
}

const VERDICT_WORDING = {
  confirmed: 'This checks out.',
  false: 'This is not true.',
  misleading: 'This is misleading. Part of it is real, but not the way it is being shared.',
  'not-yet-verifiable': 'We cannot verify this yet, so please do not forward it as fact.',
  checking: 'We are checking this now. Please hold off forwarding it until we know more.',
  unverified: 'We have not verified this yet.',
};

// A correction written to be forwarded back into the same chat the rumour
// came from. Short, plain, no jargon, no scolding.
function draftCorrection(claim) {
  const lines = [];
  lines.push('About the message going round: "' + claim.text + '"');
  lines.push(VERDICT_WORDING[claim.verdict] || VERDICT_WORDING.unverified);
  if (claim.verdictNote) lines.push(claim.verdictNote);
  if (claim.evidence.length) lines.push('What we checked: ' + claim.evidence.join('; ') + '.');
  else if (claim.contacts.length) lines.push('Who we asked: ' + claim.contacts.map((c) => c.who).join(', ') + '.');
  lines.push('Checked by our newsroom with ForwardCheck. If you hear more, send it to us and we will update this.');
  return lines.join('\n');
}

function summariseDesk(claims) {
  const byVerdict = {};
  VERDICTS.forEach((v) => { byVerdict[v] = 0; });
  let highRiskOpen = 0;
  for (const claim of claims) {
    byVerdict[claim.verdict] = (byVerdict[claim.verdict] || 0) + 1;
    const open = ['unverified', 'checking'].includes(claim.verdict);
    if (open && scoreRisk(claim).level === 'high') highRiskOpen += 1;
  }
  return { total: claims.length, byVerdict, highRiskOpen };
}

const api = { VERDICTS, CHANNELS, createClaim, scoreRisk, extractCheckables, logContact, setVerdict, draftCorrection, summariseDesk };

if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.ForwardCheck = api;
