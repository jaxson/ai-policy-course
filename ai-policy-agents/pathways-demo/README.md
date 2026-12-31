# Pathways: classroom demo

A student-built tool that checks a defence contract for its effect on modern treaties and Indigenous procurement goals. By Daniel Diamond, Laraib Fatima and Mia Sunner, PPG2012H, Winter 2026.

It is a class project, not a Government of Canada tool and not legal advice. The treaty entries are the students' summaries, and their paper says they had not been checked by Indigenous legal scholars or treaty organizations.

## How it works

It runs entirely in the browser. There is no AI model, no key and no server, and nothing typed is sent anywhere. The rules match keywords against a built-in list of 27 treaties, so the same words always give the same answer.

## What changed from the students' version

- Labels that could make it look official are gone: the "Protected B" marking, the department names in the header and the list of partner organizations.
- It uses the device's own fonts instead of loading them from Google.
- The vendor boxes work from the keyboard, and the text is larger.
- It is built with Preact and esbuild instead of React and Vite.

The rules, the scoring, the scenarios and the treaty entries are the students' own.

## Run it

`npm install`, then `npm run build` and open `public/index.html`. `npm test` runs the checks.
