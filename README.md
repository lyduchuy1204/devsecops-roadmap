<div align="center">
  <img src="src/app/icon.svg" alt="DevSecOps Roadmap logo" width="88" height="88">

  <h1>DevSecOps Roadmap</h1>

  <p>Open learning paths for DevSecOps, in English and Vietnamese.</p>

  <p>
    <a href="https://github.com/lyduchuy1204/devsecops-roadmap/actions/workflows/ci.yml"><img src="https://github.com/lyduchuy1204/devsecops-roadmap/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2a2b86" alt="MIT license"></a>
    <a href="LICENSE-CONTENT"><img src="https://img.shields.io/badge/content-CC%20BY%204.0-2a2b86" alt="Content license: CC BY 4.0"></a>
    <a href="content/kubernetes/track.json"><img src="https://img.shields.io/badge/kubernetes-v1.38-fcaf16" alt="Kubernetes v1.38"></a>
    <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/pull%20requests-welcome-fcaf16" alt="Pull requests welcome"></a>
  </p>

  <p>
    <a href="https://roadmap.devopssolution.site"><strong>Open the website</strong></a>
    ·
    <a href="docs/CONTENT_GUIDE.md">Content guide</a>
    ·
    <a href="https://github.com/lyduchuy1204/devsecops-roadmap/issues/new/choose">Report a problem</a>
    ·
    <a href="CONTRIBUTING.md">Contribute</a>
  </p>
</div>

[![Home page of DevSecOps Roadmap](docs/images/home.png)](https://roadmap.devopssolution.site)

## Table of contents

- [About](#about)
- [Kubernetes course](#kubernetes-course)
- [Features](#features)
- [Built with](#built-with)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Deployment](#deployment)
- [License](#license)
- [Acknowledgments](#acknowledgments)

## About

DevSecOps Roadmap is a catalog of free courses, ordered in five stages from Linux to security. Every course has lessons, architecture diagrams, hands-on labs, and practice questions. The Kubernetes course is open. The other courses are planned and need writers.

Each lesson follows the same rules:

- It is based on the official documentation and links to the pages it uses.
- It explains the idea with a diagram, then shows commands and manifests you can run.
- It is available in English and Vietnamese. Technical keywords stay in English in both languages.

![A lesson with an official Kubernetes diagram](docs/images/lesson.png)

## Kubernetes course

The course covers the full [CKA](content/kubernetes/exams/cka.json) and [CKAD](content/kubernetes/exams/ckad.json) curriculum in 12 modules and 74 lessons.

| Module | Topics |
| --- | --- |
| Core Concepts | Cluster architecture, control plane and node components, API objects, kubectl |
| Cluster Setup | minikube, kind, multi-node cluster with kubeadm, high availability, upgrade, etcd backup |
| Workloads | Pods, Deployments, StatefulSets, DaemonSets, Jobs, container images |
| Configuration | ConfigMaps, Secrets, requests and limits, quotas, probes |
| Scheduling | Affinity, taints, topology spread, priority, autoscaling |
| Services and Networking | Services, DNS, Ingress, Gateway API, NetworkPolicies |
| Storage | Volumes, PersistentVolumes, StorageClasses |
| Security | Authentication, RBAC, ServiceAccounts, admission control, certificates |
| Extending Kubernetes | CRI, CNI, CSI, custom resources, operators, API deprecations |
| Helm and Kustomize | Charts, releases, templates, hooks, overlays |
| Observability and Troubleshooting | Logs, metrics, debugging Pods, nodes, control plane, and networking |
| Exam Preparation | CKA and CKAD guides, kubectl speed techniques, practice tasks |

## Features

- **Course catalog.** Browse courses by topic, continue where you stopped, and see what is planned.
- **Two languages.** One button switches the page between English and Vietnamese.
- **Diagrams.** Official diagrams from kubernetes.io and our own drawings in one clear style, with a full screen view.
- **Labs.** Exam style tasks with a solution you open when you are ready.
- **Mock exams.** CKA tasks on real clusters, with a timer, automatic scoring, and a score for each domain. Every solution is tested in GitHub Actions. See [labs](labs/README.md).
- **Practice.** A quiz in each lesson and a practice page with filters by exam and module.
- **Exam map.** Each CKA and CKAD competency links to the lessons that cover it.
- **Search.** Full text search in the browser, with or without Vietnamese accents.
- **Progress.** Finished lessons are saved in your browser. No account is needed.
- **Light and dark theme.**

## Built with

- [Next.js](https://nextjs.org/) and [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [MDX](https://mdxjs.com/) and [Shiki](https://shiki.style/)
- [MiniSearch](https://lucaong.github.io/minisearch/)
- [Zod](https://zod.dev/)

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22.18 or later
- npm, which comes with Node.js

### Installation

```bash
git clone https://github.com/lyduchuy1204/devsecops-roadmap.git
cd devsecops-roadmap
npm install
npm run dev
```

Open <http://localhost:3000>.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm run format` | Format the code with Prettier |
| `npm test` | Run the tests |
| `npm run validate` | Check lessons: structure, writing rules, quiz format, MDX syntax, language parity |
| `npm run validate:strict` | Same checks, and fail on broken links between lessons and exam files |
| `npm run validate:manifests` | Check YAML manifests in lessons against the Kubernetes API |
| `npm run diagrams:preview` | Draw diagrams of a lesson folder into an HTML page |
| `npm run images:fetch` | Download the official diagrams listed in `official-images.json` |

## Project structure

```text
.
├── content/                  Learning content
│   ├── roadmap.json          Stages and courses of the roadmap
│   └── kubernetes/
│       ├── track.json
│       ├── exams/            Exam domains mapped to lessons, and mock exams
│       └── modules/          Modules and lessons
├── docs/                     Guides for contributors
├── labs/                     Clusters and scripts for the mock exams
├── public/images/            Course covers and images used in lessons
├── scripts/                  Content validation and image download
└── src/
    ├── app/[locale]/         Pages
    ├── components/           User interface
    ├── config/               Site settings
    ├── i18n/                 Interface text in each language
    └── lib/                  Content loader, MDX, search, quiz, progress
```

A lesson is a folder with four files: `en.mdx`, `vi.mdx`, `meta.json`, and `quiz.json`. Adding a lesson does not need a code change. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Roadmap

- [x] Kubernetes: CKA and CKAD
- [ ] Linux, networking, and Git
- [ ] Docker
- [ ] AWS and Cloudflare
- [ ] Terraform, CI/CD, and GitOps
- [ ] Observability and DevSecOps practices
- [x] Mock exams for CKA
- [ ] Mock exams for CKAD

The full plan is in [content/roadmap.json](content/roadmap.json). Open an [issue](https://github.com/lyduchuy1204/devsecops-roadmap/issues) to propose a course or offer to write one.

## Contributing

Fixes, translations, questions, and new courses are welcome.

1. Fork the repository and create a branch: `git checkout -b fix/pods-lesson-typo`
2. Make your change. Follow the [content guide](docs/CONTENT_GUIDE.md) for lessons.
3. Run `npm run validate` and `npm run build`.
4. Open a pull request.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Deployment

The site runs on [Vercel](https://vercel.com/) with the default Next.js settings. Every push to `main` updates <https://roadmap.devopssolution.site>.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL of the site, used in the sitemap and link previews. On Vercel, the production domain is used when the variable is empty. |

## License

- Code is released under the [MIT License](LICENSE).
- Lessons, questions, and original diagrams are released under [CC BY 4.0](LICENSE-CONTENT).
- Images in `public/images/*/official/` come from official documentation and keep their own license. Each folder has an `ATTRIBUTION.md` file.

## Acknowledgments

- [Kubernetes documentation](https://kubernetes.io/docs/home/)
- [Helm documentation](https://helm.sh/docs/)
- [Gateway API documentation](https://gateway-api.sigs.k8s.io/)
- [CNCF curriculum](https://github.com/cncf/curriculum)

Kubernetes, Helm, CKA, and CKAD are trademarks of The Linux Foundation. This project is independent and is not affiliated with The Linux Foundation or the CNCF.
