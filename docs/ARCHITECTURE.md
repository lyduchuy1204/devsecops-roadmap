# Architecture

This document explains how the site is built, so you can find the right file to change.

## Overview

The site is a [Next.js](https://nextjs.org/) application (App Router). All content is in files in the `content/` folder. There is no database. During the build, Next.js reads the content and creates a static page for every lesson in every language.

```mermaid
flowchart LR
    content["content/<br/>MDX and JSON files"] --> loader["src/lib/content.ts<br/>read and check files"]
    loader --> pages["src/app/[locale]/<br/>pages"]
    mdx["src/lib/mdx.tsx<br/>compile MDX"] --> pages
    dict["src/i18n/<br/>interface text"] --> pages
    pages --> html["Static HTML<br/>/en/... and /vi/..."]
    html --> host["Vercel"]
```

## Main ideas

### Content is data

The website says "course". The code and the content folder say "track". Both words mean the same thing.

A track is a folder. A module is a folder. A lesson is a folder with four files. The folder names set the order and the URL. Adding a lesson does not need a code change.

`src/lib/content-schema.ts` defines the shape of every content file with [Zod](https://zod.dev/). `src/lib/content.ts` reads the files, checks them against the schema, and returns typed objects (`Track`, `Module`, `Lesson`, `Question`, `Exam`).

### Two languages in the URL

Every page is under `src/app/[locale]/`. The locale is `en` or `vi`.

- `src/proxy.ts` sends a visitor from `/` to `/en` or `/vi`. It uses the saved choice (cookie) or the browser language.
- `src/lib/i18n.ts` lists the locales. To add a language, add it there, add a dictionary file, and add a `<locale>.mdx` file to each lesson.
- `src/i18n/en.json` and `vi.json` hold the interface text. `getDictionary(locale)` returns one of them.
- The language button (`LocaleSwitch`) keeps the current page and changes only the locale part of the path.
- Lesson text is in `en.mdx` and `vi.mdx`. Text in JSON files uses `{ "en": "...", "vi": "..." }`.

### The roadmap is the course catalog

`content/roadmap.json` lists every course, open or planned, in stages. `src/lib/courses.ts` joins this list with the content folder. The home page, the course menu, and the roadmap page use the result, so none of them names a single course.

Each course has a cover image in `public/images/courses/<track>.svg`. The validator reports a course without one.

### Lessons are MDX

`src/lib/mdx.tsx` compiles a lesson with these plugins:

| Plugin | Job |
| --- | --- |
| `remark-gfm` | Tables and other GitHub Markdown features |
| `rehype-slug` | Adds an id to each heading |
| `rehype-pretty-code` | Syntax highlighting with Shiki, light and dark theme |

`src/components/mdx/index.tsx` lists the components a lesson can use (`Callout`, `Figure`, `Diagram`, `Steps`, `Tabs`, `Lab`, `Solution`, `More`). To add a component, add it there, add it to `COMPONENTS` in `scripts/lib/lesson-nodes.mjs`, and document it in the content guide.

Lesson files are compiled to JavaScript during the build. Review MDX changes in pull requests like code.

### Diagrams are data

A diagram is a JSON file in the `diagrams/` folder of a lesson. `src/lib/diagram/` turns it into shapes, and the `Diagram` component writes them as an SVG on the server. The browser gets no diagram library.

| File | Job |
| --- | --- |
| `schema.ts` | Shape of the JSON file |
| `text.ts` | Width of text and line breaks, measured with the real font |
| `geometry.ts` | Right angle lines, round corners, bridges, arrow heads |
| `flow.ts`, `sequence.ts` | Layout, drawing, and checks of the two diagram types |

Colors are CSS variables in `src/app/diagram.css`, so one SVG works in light and dark theme. `scripts/validate-diagrams.mjs` checks the layout in both languages. See the [diagram guide](DIAGRAM_GUIDE.md).

### Headers

`src/config/security-headers.ts` holds the security headers. `next.config.ts` adds them to every response and sends pages with `Cache-Control: no-transform`. Without it, the proxy in front of the site takes text such as `kind@v0.33.0` for an email address and replaces it.

### Server components first

Pages and most components run on the server. A component has `"use client"` only when it needs the browser:

| Client component | Why |
| --- | --- |
| `SearchButton`, `SearchDialog` | Keyboard shortcut, search index in memory |
| `LocaleSwitch`, `NavLinks`, `CourseMenu`, `MobileMenu` | Current path, menu state |
| `CourseCatalog` | Selected topic, scroll position of the course row |
| `ThemeToggle` | Theme saved in `localStorage` |
| `Pre` (code block) | Copy button |
| `ZoomDialog` | Full screen view of figures and diagrams |
| `Tabs`, `Toc` | Selected tab, section in view |
| `QuestionCard`, `PracticeRunner` | Answers and score |
| `LessonCheck`, `CompleteLesson`, `CourseProgress`, `ContinueLearning` | Progress saved in `localStorage` |

### Search

`src/app/[locale]/search.json/route.ts` builds one JSON file for each language during the build. It has one entry for each lesson section. The browser downloads it when the visitor opens search for the first time and searches it with [MiniSearch](https://lucaong.github.io/minisearch/). Search ignores Vietnamese accents.

### Practice and exams

- `quiz.json` files are the single source of questions. The lesson page shows the questions of that lesson. The practice page loads all questions and filters them by exam and module.
- `content/<track>/exams/<exam>.json` lists the domains and competencies of an exam and the lessons that cover each one. The exam page shows this map. `npm run validate:strict` fails when a competency has no lesson.

### Mock exams

A mock exam is a folder of tasks in `content/<track>/exams/<exam>/<mock>/`. The website and the lab share these files:

| Part | Job |
| --- | --- |
| `labs/exam.sh` | Creates kind clusters, runs `setup.sh` of each task, and scores with `check.sh` |
| `src/app/[locale]/exams/[exam]/[mock]/` | Shows the tasks with a timer. Solutions stay hidden until the reader finishes |
| `src/lib/mock-session.ts` | Keeps the running exam in `localStorage`, so a reload does not stop the timer |
| `src/lib/mock-exam.ts` | Reads the result code of the script and computes the score of each domain |
| `scripts/test-mock-exam.mjs` | Runs the code blocks of each solution on a real cluster. The workflow `labs.yml` starts it for every change |

The website never talks to the clusters. The script prints a result code, and the reader pastes it into the page. The validator checks that the points of a mock exam match the domain weights of the real exam.

### Progress

Completed lessons are saved in the browser in `localStorage` (`src/lib/progress.ts`). No data is sent to a server.

## Routes

| Path | File | Content |
| --- | --- | --- |
| `/[locale]` | `src/app/[locale]/page.tsx` | Course catalog, courses in progress, and exams |
| `/[locale]/roadmap` | `roadmap/page.tsx` | All courses in the order of the stages |
| `/[locale]/learn/[track]` | `learn/[track]/page.tsx` | Course overview |
| `/[locale]/learn/[track]/[module]/[lesson]` | `learn/[track]/[module]/[lesson]/page.tsx` | Lesson |
| `/[locale]/exams` | `exams/page.tsx` | Exam list |
| `/[locale]/exams/[exam]` | `exams/[exam]/page.tsx` | Exam domains mapped to lessons |
| `/[locale]/practice` | `practice/page.tsx` | Practice questions |
| `/[locale]/contribute` | `contribute/page.tsx` | How to contribute |
| `/[locale]/search.json` | `search.json/route.ts` | Search index |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `robots.ts` | For search engines |

## Design

Colors and fonts are CSS variables in `src/app/globals.css`. The brand colors are navy `#2a2b86` and gold `#fcaf16`. The text font is Montserrat and the code font is JetBrains Mono. Dark mode changes the variables through `data-theme="dark"` on the `<html>` element. `src/lib/theme.ts` reads and saves the choice.

## Add a new track

1. Add the track to `content/roadmap.json` with `"status": "planned"`, and add a cover image. The [content guide](CONTENT_GUIDE.md#course-covers) explains the format.
2. Create `content/<track>/track.json` and the `modules/` folder. Use the Kubernetes track as a model.
3. Write lessons. Follow the [content guide](CONTENT_GUIDE.md).
4. If the track has official diagrams, add `official-images.json` and run `npm run images:fetch <track>`.
5. Change the status in `roadmap.json` to `"available"`.

The home page, roadmap, search, practice page, and sitemap pick up the new track from the content folder.
