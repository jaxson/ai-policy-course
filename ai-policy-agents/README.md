# AI agents to try

Working examples for PPG2012H, Applied AI Systems and Governance. Try them, look at how they are built, and find where they go wrong. They are class demonstrations, not advice.

## Live demos

### [ODSP Policy Agent](https://odsp-student-demo.netlify.app)

Answers questions about Ontario Disability Support Program policy, using only a summary the students wrote. Open the directives it cites and check its numbers.

By Drew Steckle and team, Winter 2026. Not an Ontario government service. [Code for the demo](odsp-agent-demo/) and [the students' original](odsp-agent/).

### [AI Policy Briefing Agent](https://ai-brief-demo.netlify.app)

Searches Canadian news and writes a short briefing. Check its sources: does each claim match the article?

By Jaxson Khan. [Code](../ai-policy-brief-demo/), and [a setup guide with a sample brief](policy-brief-example/).

### [Pathways](https://pathways-student-demo.netlify.app)

Checks a defence contract for its effect on modern treaties and Indigenous procurement goals. It uses fixed rules and keyword matching, with no AI model, so compare it with the ODSP agent. Which contracts does it get wrong, and why?

By Daniel Diamond, Laraib Fatima and Mia Sunner, Winter 2026. Not a Government of Canada tool, and not legal advice. [Code](pathways-demo/).

## Not live right now

- [Ontario Bills Tracker](ontario-bills-tracker/) (student-built): summarizes bills before the Ontario Legislature. The demo is offline.

## Limits

The ODSP and briefing demos have daily limits on use. Pathways has none. If you reach the ODSP agent's limit, its page shows how to run the agent in your own Claude account.
