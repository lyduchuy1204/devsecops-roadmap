# Content guide

This guide explains how to write a lesson. Read it before you add or change content.

## Folder layout

```text
content/
├── roadmap.json                     All tracks shown on the roadmap page
└── kubernetes/                      One folder for each track
    ├── track.json                   Track title, description, official links
    ├── official-images.json         List of official diagrams and their sources
    ├── exams/
    │   ├── cka.json                 Exam domains and the lessons that cover them
    │   ├── cka/mock-1/              Mock exam, one folder for each task (see labs/README.md)
    │   └── ckad.json
    └── modules/
        └── 01-core-concepts/        Module folder: number + name
            ├── module.json          Module title and description
            └── 02-cluster-architecture/   Lesson folder: number + name
                ├── en.mdx           Lesson in English
                ├── vi.mdx           Lesson in Vietnamese
                ├── meta.json        Time, exams, official references
                ├── quiz.json        Questions for the lesson and the practice page
                └── diagrams/        Drawings used in the lesson, one JSON file for each
```

The number sets the order. The name after the number becomes the URL:
`content/kubernetes/modules/01-core-concepts/02-cluster-architecture` is served at
`/en/learn/kubernetes/core-concepts/cluster-architecture`.

Use lower case letters, digits, and hyphens in folder names.

## Lesson files

### en.mdx and vi.mdx

Each file starts with a frontmatter block:

```mdx
---
title: Cluster Architecture
description: One sentence that says what the reader learns. At most 180 characters.
---

A short introduction of two or three sentences.

## First section
```

Rules:

- Do not write a level 1 heading (`# Title`). The page title comes from the frontmatter.
- Use `##` for sections and `###` for sub-sections.
- Both files must have the same structure: same headings in the same order, same components, same diagrams, same code blocks.
- Code blocks must be identical in both files. Only comment lines may be translated.

### meta.json

```json
{
  "minutes": 15,
  "exams": ["cka", "ckad"],
  "references": [
    { "title": "Cluster Architecture", "url": "https://kubernetes.io/docs/concepts/architecture/" }
  ]
}
```

- `minutes`: time to read the lesson and do the lab.
- `exams`: ids of the exams this lesson helps with. Use an empty list if there is none.
- `references`: the official pages the lesson is based on. At least one. Use the page title as the title.

### quiz.json

A list of at least 3 questions (4 to 5 is best):

```json
[
  {
    "question": { "en": "Which component stores all cluster data?", "vi": "Component nào lưu toàn bộ dữ liệu của cluster?" },
    "options": [
      { "en": "`etcd`", "vi": "`etcd`" },
      { "en": "`kubelet`", "vi": "`kubelet`" }
    ],
    "answer": [0],
    "explanation": { "en": "Why the answer is correct.", "vi": "Vì sao đáp án đúng." }
  }
]
```

- `answer` holds the zero-based indexes of the correct options. Two or more indexes make a "select all" question.
- Use 3 or 4 options. Wrong options must be believable.
- Put the correct answer at a different position in each question.
- The explanation says why the answer is correct and, if useful, why another option is wrong.
- You can use `` `code` `` marks in all text fields. Other Markdown is not rendered.
- Ask about behavior and commands that matter in real work and in the exams. Do not ask about trivia.

## Writing rules

1. **Use the official documentation as the source.** Check every fact, field name, command, and default value against the current docs. List the pages in `meta.json`. Do not copy long passages. Explain in your own words.
2. **Short sentences, simple words.** Many readers do not have English as their first language. Prefer "use" to "utilize" and "start" to "initiate". One idea per sentence.
3. **No filler.** Do not address the reader's level ("for beginners", "as an expert"). Do not announce what you will say. Start with the content.
4. **Explain why, then show how.** A concept, then a diagram or example, then a command the reader can run.
5. **Every command and manifest must work** on the Kubernetes version in `track.json`. Use current API versions (`apps/v1`, `networking.k8s.io/v1`, `gateway.networking.k8s.io/v1`, and so on).
6. **No shell prompt in commands.** Write `kubectl get pods`, not `$ kubectl get pods`, so the copy button gives a command that runs. Put example output in a separate `text` block.
7. **Use plain names in examples**: `web`, `api`, `db`, `demo` namespace, `nginx` and `busybox` images with a version tag.
8. **Plain punctuation.** Do not use en dashes, em dashes, or emoji. Do not use semicolons in prose: write two sentences or use a comma. Semicolons are fine in code. `npm run validate` checks this.
9. **Name what the exam needs.** Use `<Callout type="exam">` for tips that save time or avoid a common mistake in CKA or CKAD.

### Clear at the first reading

A reader knows the Linux command line, networking basics, and containers. This reader must understand every lesson without reading a paragraph twice.

1. **One lesson, one job.** The introduction says what the reader can do at the end. When a lesson needs more than three new big ideas, split it.
2. **Example first, rule second.** Show a concrete case with names and numbers, then the general rule. Start a section with the problem that it solves.
3. **At most three new terms in a section.** Define each one in one sentence when it appears, with an everyday comparison when that helps.
4. **The main way first.** Show the one way that works in most cases, from start to result. Variants, rare fields, and history come later or in a `<More>` block.
5. **Apply what you show.** An example manifest can be applied in the practice cluster when the reader reaches it. Say what to look for in the output.
6. **Small pieces.** A paragraph has at most four short sentences. A bullet has at most two. A table cell has one. A manifest with more than three new fields gets highlighted lines and one sentence for each new field.
7. **No loose references.** "It" and "this" point to one thing only. Name the thing again when two are possible.
8. **Short.** Aim at 2,000 words with code, and stay below 2,800. Practice pages can be longer.

### Vietnamese rules

- Write natural Vietnamese with full sentences. Do not translate word by word.
- **Keep technical keywords in English**: Pod, Deployment, Service, node, cluster, control plane, container, image, namespace, label, selector, manifest, workload, rolling update, rollback, scheduler, volume, architecture, diagram, workflow, troubleshooting, and every Kubernetes kind, field, and command.
- Do not add a plural "s" to English words in Vietnamese text: write "các Pod", not "các Pods".
- Address the reader as "bạn".
- Translate the title, description, and labels of diagrams, but keep component names in English.

## Components

Use only these components in MDX files.

### Callout

```mdx
<Callout type="note">
Text of the note.
</Callout>

<Callout type="warning" title="Data loss">
A custom title replaces the default one.
</Callout>
```

Types: `note` (extra information), `tip` (good practice), `warning` (risk of errors or data loss), `exam` (exam tip).
Use at most three or four callouts in a lesson.

### Figure

Shows an image with a caption and a credit line. Use it for official diagrams.

```mdx
<Figure
  src="/images/kubernetes/official/components-of-kubernetes.svg"
  alt="Describe what the image shows, for readers who cannot see it."
  caption="Components of a Kubernetes cluster"
  source="Kubernetes documentation: Kubernetes Components"
  sourceUrl="https://kubernetes.io/docs/concepts/overview/components/"
/>
```

- Official images are in `public/images/<track>/official/`. The list with titles and source pages is in `content/<track>/official-images.json`.
- To add an official image, add it to `official-images.json` and run `npm run images:fetch`. Do not edit the image.
- `source` and `sourceUrl` are required for every image that you did not draw yourself. The default license text is "CC BY 4.0". Set `license="..."` if the image has another license.
- Use an official diagram when one exists for the topic. Explain below the image how to read it.

### Diagram

Shows a diagram from the `diagrams/` folder of the lesson. One JSON file holds the drawing for both languages.

```mdx
<Diagram name="service-to-pods" />
```

- The [diagram guide](DIAGRAM_GUIDE.md) explains the format and shows examples.
- Preview your diagrams with `npm run diagrams:preview <lesson folder>`.
- Every lesson needs at least one diagram (`Figure` or `Diagram`) that shows the architecture or the workflow of the topic.

### Steps

Numbered steps. Each `###` heading inside starts a new step.

```mdx
<Steps>

### Install the tool

Text and code.

### Create the cluster

Text and code.

</Steps>
```

### Tabs

Variants of the same step, for example one tab for each tool or operating system.

```mdx
<Tabs labels={["Debian and Ubuntu", "RHEL and Fedora"]}>
<Tab>

Content of the first tab.

</Tab>
<Tab>

Content of the second tab.

</Tab>
</Tabs>
```

### Lab and Solution

A hands-on task. Put the answer in a `Solution`, which is closed until the reader opens it.

```mdx
<Lab title="Create a Deployment and scale it">

The task, written like an exam task: what must exist at the end.

<Solution>

Commands and manifests that solve the task, and how to check the result.

</Solution>

</Lab>
```

- `title` is required and stands on the same line as `<Lab`. It appears in the table of contents, so two labs in one lesson need different titles.
- Every lesson about a resource or a tool needs at least one lab.

### More

Text that a reader can skip at the first reading, for example rare fields, history, or a comparison with an old version. It is closed until the reader opens it.

```mdx
<More title="Fields that you rarely need">

Tables, lists, and code blocks.

</More>
```

- `title` is required and says what is inside.
- Never hide a fact that a lab, a quiz question, a later lesson, or an exam task needs.
- No headings inside. At most two blocks in a lesson.

### Code blocks

````mdx
```yaml title="deployment.yaml" {5-6}
apiVersion: apps/v1
kind: Deployment
```
````

- Always set the language: `bash`, `yaml`, `json`, `text`, `dockerfile`, `ini`, `toml`, `go`.
- `title="..."` shows a file name above the block.
- `{5-6}` highlights lines.
- Curly braces in normal text need code marks: `` `{name}` ``. The validator rejects JavaScript expressions in lessons.

### Links

- Link to another lesson with a path that starts with `/learn/`: `[Pods](/learn/kubernetes/workloads/pods)`. Do not add the language. The site adds it.
- Link to official pages with the full URL.

### Blank lines

Leave a blank line after an opening component tag and before a closing tag when the content has Markdown (lists, code blocks, headings). See the examples above.

## Clusters and labs of the Kubernetes course

The course uses two clusters. A lesson says which one it needs when the difference matters.

| Cluster | Built in | Nodes | Version |
| --- | --- | --- | --- |
| kind | `01-core-concepts/01-what-is-kubernetes` | `kind-control-plane`, `kind-worker`, `kind-worker2` | v1.37 |
| kubeadm | `02-cluster-setup/04` and `05` | `cp1`, `worker1`, `worker2` | v1.37.4, upgraded to v1.38.0 in `07` |

- Run every command of a changed lesson from the first to the last block on one of these clusters before you open a pull request. Copy the output from this run.
- Create every object that an example uses, and delete it at the end. The next lesson starts in the namespace `default` without leftovers.
- Add a wait (`kubectl wait`, `kubectl rollout status`) where a reader who types fast gets an error.
- Define a term in one sentence at its first use, in the order of the lessons. Then link to the lesson with the details.
- A lab must be solvable without the solution. The solution never shows a command or field for the first time. Prefer tasks that change or repair an existing object.
- Say in one sentence when the CKA curriculum does not name a part.

## Course covers

Every course in `content/roadmap.json` has a cover image in `public/images/courses/<track>.svg`. The home page and the roadmap show it.

- Size: `viewBox="0 0 320 180"`. Fill the whole area with one background color.
- Colors: ink `#17183b`, navy `#2a2b86`, indigo `#5153c9`, light lavender `#dfe0f7`, gold `#fcaf16`, and white.
- Draw one simple picture of the topic with shapes. Do not use text, product logos, photos, or scripts.
- Choose a background color that is different from the courses next to it on the roadmap.

## Lesson structure

A lesson about a Kubernetes resource usually has these sections:

1. Introduction: what it is and which problem it solves (two or three sentences, no heading).
2. How it works: concept and a diagram.
3. Manifest: a full, minimal YAML example with the important fields explained.
4. Common operations: imperative `kubectl` commands and how to check the result.
5. Details that cause problems: defaults, limits, common errors.
6. Lab with solution.
7. Summary: three to five bullet points. Use the heading `## Summary` (Vietnamese: `## Tóm tắt`).

Adapt the structure for setup guides (use `Steps`) and troubleshooting lessons (symptom, cause, check, fix).

## Check your change

```bash
npm run validate             # structure, quiz format, MDX syntax, en/vi parity, diagrams
npm run validate:manifests   # YAML manifests against the Kubernetes API
npm run build                # full site build
```

To check one module or lesson only:

```bash
node scripts/validate-content.mjs content/kubernetes/modules/03-workloads
```

The manifest check has two exceptions:

- A manifest with an API version that Kubernetes removed is only allowed when the title of the code block contains `legacy`, for example `title="legacy.yaml"`.
- A Kustomize patch does not need all required fields. The check finds patches by their file name in `patches` of a Kustomization in the same lesson.

Run `npm run dev` and open the lesson to check the result in both languages and both themes.

## Licenses

- Lesson text and your own diagrams: CC BY 4.0.
- Code examples: MIT.
- Official images keep their own license. The Kubernetes documentation is CC BY 4.0.
