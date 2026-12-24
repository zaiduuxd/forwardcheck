# ForwardCheck

**A voice-note-first rumour desk for small newsrooms.**

Free, open source (MIT), and built for the way rumours actually arrive: as forwarded voice notes, screenshots and half-remembered claims in messaging apps — not as tidy press releases.

> Status: early-stage, working prototype. ForwardCheck is being developed by an applicant to the **Reynolds Journalism Institute (RJI) Professional Innovation Fellowship 2027, Emerging Technology track**. It is an application in progress — ForwardCheck has **not** been accepted into, endorsed by, or funded by RJI. We say so plainly because a verification tool should model the honesty it asks of newsrooms.

## Why this exists

Small and local newsrooms are often the first place a community turns when a forwarded voice note claims a road is closed, a school is shut, water is unsafe, or an official has said something they never said. The desk that has to answer is frequently one or two people, working from phones, with no dedicated verification team, no expensive monitoring suite, and no time to build one.

ForwardCheck gives that desk a simple, auditable workflow:

1. **Capture** the claim exactly as it arrived — voice note, transcript, screenshot text, or a reporter's note of a phone call.
2. **Extract** the checkable assertions: who, what, where, when, and what evidence would settle it.
3. **Score** urgency and risk (could this cause panic, harm, or a wrong public decision if repeated?).
4. **Assign** the next verification step to a named person, with a deadline.
5. **Record** sources contacted, what they said, and what remains unknown.
6. **Publish a verdict with receipts** — confirmed, false, misleading, or not yet verifiable — plus a short, forwardable correction written for the same channels the rumour travelled through.

## What's in this repository

| Path | What it is |
| --- | --- |
| `src/forwardcheck.js` | Dependency-free core library: claim intake, risk scoring, verdict states, correction drafting helpers. Runs in Node and the browser. |
| `demo/index.html` | A self-contained demo dashboard. Open it in any browser — no build step, no server, no account. |
| `examples/sample-claims.json` | Realistic sample claims for trying the workflow end to end. |
| `docs/workflow.md` | The rumour-desk workflow, step by step, for editors. |
| `docs/verification-checklist.md` | A printable checklist for the person on the desk. |
| `docs/roadmap.md` | Where this is going, and what is deliberately out of scope. |
| `tests/forwardcheck.test.js` | Tests for the core library (Node's built-in test runner). |
| `CONTRIBUTING.md` | How journalists, developers and translators can help. |

## Quick start

### Try the demo (30 seconds)

Open `demo/index.html` in a browser. Add a claim, score it, move it through the desk, and draft a correction. Everything runs locally; nothing leaves your machine.

### Use the library

```js
const { createClaim, scoreRisk, setVerdict, draftCorrection } = require('./src/forwardcheck');

const claim = createClaim({
  text: 'Voice note says the bridge on Mill Road is closed today',
  channel: 'voice-note',
  receivedFrom: 'community tip line',
});

console.log(scoreRisk(claim)); // { score, level, reasons }
setVerdict(claim, 'misleading', { evidence: ['Council highways desk, 09:12'] });
console.log(draftCorrection(claim));
```

### Run the tests

```bash
node --test tests/
```

No dependencies. Node 18 or newer is enough.

## Design principles

- **Voice-note-first.** Audio is the primary artefact, not an afterthought. Transcripts sit alongside the original claim, never replace it.
- **Receipts over vibes.** Every verdict links to who was asked, what they said, and when. "Not yet verifiable" is a first-class, publishable answer.
- **Small-newsroom realistic.** No accounts, no servers, no procurement process to try it. If it cannot run on a borrowed laptop, it does not ship.
- **Corrections that travel.** A verdict is only useful if it can be forwarded back into the same groups the rumour came from, in plain language.
- **Human judgement, machine bookkeeping.** ForwardCheck organises the work; editors make the calls. It does not auto-declare truth.
- **Free and open source.** MIT licensed, so any newsroom, journalism school or community group can use, adapt and translate it.

## Who it's for

- Local and regional newsrooms without a dedicated verification desk
- Community and hyperlocal publishers fielding tips over messaging apps
- Journalism educators teaching verification as a workflow, not a slogan
- Civil-society groups running rumour-tracking during elections, emergencies and public-health scares

## Honest limitations

ForwardCheck is a young prototype. It does not transcribe audio by itself, does not monitor messaging platforms, and does not detect synthetic media. Those are roadmap items and partnership questions — see `docs/roadmap.md`. What it does today is the unglamorous, essential part: turning a chaotic forward into a tracked, scored, assignable, auditable piece of verification work.

## Licence

MIT. See `LICENSE`. Use it, fork it, translate it, build a newsroom on it.

## Scope

**In scope now:** claim intake from voice notes and forwards, checkable-assertion extraction, risk and urgency scoring, assignment, source-contact logging, verdicts with evidence, and forwardable corrections.

**In scope next:** assisted transcription, multilingual claim handling, shared desks for partner newsrooms, and exportable public verdict pages.

**Out of scope:** automated truth declaration, covert monitoring of private groups, and replacing editorial judgement. ForwardCheck will never scrape private conversations or publish a verdict no human has approved.

## How it will work in future

A reporter forwards a voice note to the desk. ForwardCheck transcribes it, keeps the original audio attached, extracts the checkable claims, and flags the riskiest one first. It suggests who can settle it — the council highways desk, the school office, the hospital switchboard — and drafts the questions. As answers come in, they are logged against the claim. When the editor is satisfied, one click produces a verdict card and a short correction in the language and format of the original forward, ready to send back into the same community channels. Over time, the desk builds a searchable memory of recurring rumours, so the next time the same voice note resurfaces, the answer is already there.

## How it helps small newsrooms

- **Speed without recklessness:** triage by risk, so the dangerous rumour gets checked before the merely silly one.
- **A memory that survives staff turnover:** every claim, source and verdict stays searchable.
- **Trust you can show:** published receipts — who was asked, what they said — instead of "trust us".
- **Reach where rumours live:** corrections formatted for forwarding, not just for a website nobody in the group chat will open.
- **Zero procurement:** free, MIT-licensed, runs locally, no account needed to start.

## Roadmap phases

1. **Phase 1 — Desk prototype (now):** core library, demo dashboard, workflow docs, tests.
2. **Phase 2 — Voice pipeline:** pluggable transcription, language detection, claim extraction assist.
3. **Phase 3 — Newsroom pilots:** work with a small cohort of local newsrooms; measure time-to-verdict and correction reach.
4. **Phase 4 — Shared rumour memory:** opt-in, privacy-preserving matching of recurring claims across partner desks.
5. **Phase 5 — Public verdict pages and embeds:** searchable, citable verdicts other outlets can link instead of repeating the rumour.

See `docs/roadmap.md` for detail.
