'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fc = require('../src/forwardcheck');

test('a claim keeps the words as they arrived', () => {
  const claim = fc.createClaim({ text: 'Bridge closed today', channel: 'voice-note' });
  assert.equal(claim.verdict, 'unverified');
  assert.equal(claim.channel, 'voice-note');
});

test('empty claims are refused', () => {
  assert.throws(() => fc.createClaim({ text: '  ' }));
});

test('risky, urgent claims score higher than calm ones', () => {
  const risky = fc.createClaim({ text: 'Urgent: water unsafe today, forward this now', channel: 'voice-note' });
  const calm = fc.createClaim({ text: 'Library opens an hour later on Sundays' });
  assert.ok(fc.scoreRisk(risky).score > fc.scoreRisk(calm).score);
  assert.equal(fc.scoreRisk(risky).level, 'high');
});

test('a settled verdict needs receipts', () => {
  const claim = fc.createClaim({ text: 'School is shut tomorrow' });
  assert.throws(() => fc.setVerdict(claim, 'false'));
  fc.logContact(claim, { who: 'School office', said: 'Open as usual' });
  fc.setVerdict(claim, 'false', { evidence: ['School office, confirmed by phone'] });
  assert.equal(claim.verdict, 'false');
});

test('corrections are plain and forwardable', () => {
  const claim = fc.createClaim({ text: 'Bridge closed today', channel: 'voice-note' });
  fc.setVerdict(claim, 'misleading', { evidence: ['Council highways desk'], note: 'One lane is shut for repairs. The bridge is open.' });
  const note = fc.draftCorrection(claim);
  assert.match(note, /misleading/i);
  assert.match(note, /Council highways desk/);
});

test('desk summary counts open high risk claims', () => {
  const claims = [
    fc.createClaim({ text: 'Urgent: hospital closed today, share now', channel: 'voice-note' }),
    fc.createClaim({ text: 'Market moves to Saturday' }),
  ];
  const summary = fc.summariseDesk(claims);
  assert.equal(summary.total, 2);
  assert.equal(summary.highRiskOpen, 1);
});
