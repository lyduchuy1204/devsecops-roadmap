# Contributing

Thank you for helping. This project is a shared knowledge base, and every page can be improved.

## What you can do

| Change | Where |
| --- | --- |
| Fix a mistake or unclear text in a lesson | `content/<track>/modules/<module>/<lesson>/en.mdx` and `vi.mdx` |
| Improve a translation | The `vi.mdx` or `en.mdx` file of the lesson |
| Add or fix a practice question | `quiz.json` of the lesson |
| Add a lesson | A new lesson folder in a module |
| Update the exam mapping | `content/<track>/exams/<exam>.json` |
| Start a new track | Open an issue first, then add `content/<track>/` |
| Fix the site | `src/` |

## Before you start

- For a small fix, open a pull request directly.
- For a new lesson, a new track, or a change to the site design, open an issue first so we can agree on the plan.
- Read the [content guide](docs/CONTENT_GUIDE.md). It explains the file format, the components, and the writing rules.

## Steps

1. Fork the repository and create a branch from `main`.

   ```bash
   git checkout -b fix/pods-lesson-typo
   ```

2. Install and start the site.

   ```bash
   npm install
   npm run dev
   ```

3. Make your change. Keep `en.mdx` and `vi.mdx` in sync: same headings, same diagrams, same code.

4. Check your change.

   ```bash
   npm run validate
   npm run validate:manifests
   npm run lint
   npm test
   npm run build
   ```

5. Commit with a short message that says what changed.

   ```text
   content(kubernetes): fix maxSurge default in deployments lesson
   feat(search): show module name in results
   ```

6. Open a pull request. Say what you changed and why. Link the official page that supports a content change.

## Content rules in short

- The official documentation is the source. Link it in `meta.json`.
- Short sentences and simple words.
- Technical keywords stay in English in both languages.
- Every command and manifest must work on the version named in `track.json`.
- No emoji, no en or em dashes, no semicolons in prose.
- Do not copy text or images from paid courses, books, or exam simulators.
- Do not share real exam questions. This breaks the exam rules of The Linux Foundation.

## Code rules in short

- TypeScript, React Server Components by default. Add `"use client"` only where the browser is needed.
- Names in English, simple and clear: `getTrack`, `LessonQuiz`, `buildSearchIndex`.
- Interface text goes in `src/i18n/en.json` and `src/i18n/vi.json`, not in components.
- Prettier formats the code: no semicolons, 120 characters. Run `npm run format`.
- Clear names instead of code comments.
- Run `npm run lint` and `npm run typecheck`.

## Review

A maintainer reviews each pull request. For content, the reviewer checks facts against the official documentation, so a link to the source page speeds up the review.

By contributing, you agree that your content is shared under [CC BY 4.0](LICENSE-CONTENT) and your code under the [MIT License](LICENSE).
