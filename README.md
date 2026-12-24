# ForwardCheck

**A voice-note-first rumour desk for small newsrooms.**

You know how it goes. A voice note lands in a family group. Someone says the bridge is closed, the school is shut, the water is not safe to drink. By the time it reaches your newsroom, half the town has heard it, and everyone wants to know if it is true.

ForwardCheck is a small, free tool for that exact moment. It helps a tiny desk log the claim exactly as it arrived, work out how risky it is to repeat, figure out who can actually settle it, and publish a verdict with receipts. Then it helps you write the correction in plain words people will actually forward back.

It is open source under the MIT licence. Take it, use it, change it, translate it.

> Where things stand: this is an early, working prototype. I am applying to the **Reynolds Journalism Institute Professional Innovation Fellowship 2027, Emerging Technology track**. To be clear, that is an application. ForwardCheck has not been accepted, endorsed or funded by RJI. A tool about checking claims should be honest about its own.

## How it works

1. **Log it as it arrived.** Voice note, screenshot, forwarded message, a note of a phone call. Keep the original words.
2. **Work out what would settle it.** Most rumours hide one checkable question, and usually one phone call can answer it.
3. **Sort by risk.** Claims about safety, health, elections and money go first, especially the ones shouting "today" and "share now".
4. **Ring people and write it down.** Who you asked, what they said, when. Even the no answers. Especially the no answers.
5. **Publish a verdict.** Confirmed, false, misleading, or not yet verifiable. That last one is a real answer, and it beats silence.
6. **Send the correction back the way the rumour came.** Short, plain, forwardable, in the language people are using. No scolding. Nobody forwards a scolding.

## Scope

**Now:** claim intake, risk scoring, contact logging, verdicts with evidence, correction drafting, a demo dashboard, docs and tests.

**Next:** help with transcription, multilingual claims, shared desks for partner newsrooms, public verdict pages.

**Never:** automated truth declarations, scraping private groups, naming tipsters. A human editor makes the call. Always.

## What is in here

| Path | What it is |
| --- | --- |
| `src/forwardcheck.js` | The core library. No dependencies. Runs in Node and the browser. |
| `demo/index.html` | A demo desk you can open in any browser. No build step, no server, no account. |
| `examples/sample-claims.json` | Made up sample claims, shaped like the real thing. |
| `docs/workflow.md` | The workflow and a checklist for the person on the desk. |
| `docs/roadmap.md` | Where this is headed, phase by phase. |
| `tests/forwardcheck.test.js` | Tests, using Node's built in test runner. |
| `CONTRIBUTING.md` | How to help, with or without code. |

## Try it

Open `demo/index.html` in a browser. Add a claim, see how it scores, move it to a verdict, read the correction it drafts. Everything happens on your machine.

Or use the library:

```js
const { createClaim, scoreRisk, setVerdict, draftCorrection } = require('./src/forwardcheck');

const claim = createClaim({
  text: 'Voice note says the bridge on Mill Road is closed today',
  channel: 'voice-note',
  receivedFrom: 'community tip line',
});

console.log(scoreRisk(claim));
setVerdict(claim, 'misleading', { evidence: ['Council highways desk, 09:12'] });
console.log(draftCorrection(claim));
```

Run the tests with:

```bash
node --test tests/
```

Node 18 or newer. Nothing to install.

## How this helps small newsrooms

- **The dangerous rumour gets checked first**, not just the loudest one.
- **The desk remembers.** Claims, sources and verdicts stay searchable when staff change and when the same voice note resurfaces next year.
- **Trust you can show.** Published receipts, who was asked and what they said, instead of "trust us".
- **Corrections that travel.** Written for group chats, not just for a website nobody in the chat will open.
- **No procurement saga.** Free, MIT licensed, runs locally. A borrowed laptop is enough to start.

## Where it goes next

1. **Phase 1, desk prototype (now):** core library, demo, docs, tests.
2. **Phase 2, voice pipeline:** transcription help, language detection, better extraction of places, times and quoted claims. The original audio always stays attached.
3. **Phase 3, newsroom pilots:** a small cohort of local newsrooms, measuring time to verdict and how far corrections travel.
4. **Phase 4, shared rumour memory:** partner desks spot recurring claims across towns, with privacy first and no scraping of private groups.
5. **Phase 5, public verdict pages:** searchable, citable verdicts other outlets can link to instead of repeating the rumour.

Full detail in `docs/roadmap.md`.

## Honest limitations

This is young. It does not transcribe audio by itself yet. It does not monitor messaging apps. It does not detect synthetic media. What it does today is the unglamorous part that matters: turning a chaotic forward into tracked, scored, assignable verification work with a paper trail.

## Licence

MIT. See `LICENSE`.
