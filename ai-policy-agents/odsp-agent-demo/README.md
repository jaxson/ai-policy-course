# ODSP Policy Agent (student demo)

**Try it:** https://odsp-student-demo.netlify.app

A hosted version of a student class project, set up so a class can try it. It answers questions about Ontario Disability Support Program (ODSP) income support policy from a summary the students wrote.

This is not an Ontario government service, and it does not give advice.

**Original agent:** Drew Steckle ([@drewsteckle](https://github.com/drewsteckle)) and team, PPG2012H, Winter 2026. [Original repository](https://github.com/drewsteckle/social-worker-agent)

## What changed from the original

- Each visitor has their own conversation. The original kept one list for everyone, so visitors would have shared a chat.
- The government logos and colours, the photo and the outside contact's name are gone, and the page says it is a student project.
- The agent says its dollar figures are from 2025.
- Left out: the form templates, PDF export, eligibility checker and quick facts table.
- Replies can only link to Ontario government pages, and can't carry code into the page.
- There are limits on use, described below. The model is the one the course briefing demo uses.

The students' policy summary is unchanged. Most of their instructions are too; see `lib/prompt.txt`.

## Limits

| Limit | Messages |
|---|---|
| One browser, per day | 20 |
| One network, per day | 250 |
| Everyone, per day | 300 |
| Everyone, per month | 1,500 |

Change them in `lib/limits.mjs` (and the number of questions shown in `public/app.js`). Days run on Toronto time. If the counts can't be read, the demo stops instead of spending. The demo also keeps its own spending under $20 USD a month, whichever key it uses (`MONTHLY_BUDGET_USD` in `lib/limits.mjs`): it sets money aside before each message, then records what the message cost.

## Settings

Set these in Netlify, never in a file:

- `ANTHROPIC_API_KEY`: a Claude API key. A Netlify team variable works. It stays on the server.
- `DEMO_CLASS_CODE` (optional): when set, visitors need this code to ask anything.

## Files

- `public/`: the page
- `netlify/functions/chat.mjs`: the server side
- `lib/prompt.txt` and `public/policy-text.txt`: what the agent reads. After editing either, run `node lib/build-prompt.mjs`.
- `tests/`: run `npm test`. The tests use stand-ins, so they need no key and no installed packages.
