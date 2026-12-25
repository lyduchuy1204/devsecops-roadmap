# Labs

[Tiếng Việt](README.vi.md)

Mock exams that run on real Kubernetes clusters. A script creates the clusters and the starting state of each task, and scores your work. The tasks and the timer are on the website: <https://roadmap.devopssolution.site/en/exams/cka>.

## Choose where to run

### In the browser

[Open the repository in GitHub Codespaces](https://codespaces.new/lyduchuy1204/devsecops-roadmap?quickstart=1). The first start takes a few minutes and installs all tools. Stop the codespace when you take a break, because only running time counts against the free hours of your account.

### On your computer

You need 4 CPU cores and 8 GB of memory for Docker, and these tools:

| Tool | Version | Install |
| --- | --- | --- |
| Docker | current | [Get Docker](https://docs.docker.com/get-started/get-docker/) |
| kind | v0.33.0 | [kind quick start](https://kind.sigs.k8s.io/docs/user/quick-start/) |
| kubectl | v1.37 | [Install kubectl](https://kubernetes.io/docs/tasks/tools/) |
| Helm | v3 or later | [Install Helm](https://helm.sh/docs/intro/install/) |

**Windows**: the scripts need Bash, so run them in WSL 2.

1. Open PowerShell as administrator, run `wsl --install`, and restart the computer.
2. Install Docker Desktop and turn on the integration with your WSL distribution in Settings, Resources, WSL integration.
3. Open the Ubuntu terminal. Do the next steps there, in your Linux home folder and not in `/mnt/c`.

**Linux and WSL**: `labs/setup-tools.sh` installs kind, turns on completion for kubectl, and adds the alias `k`, the same as on the exam machines.

Get the code:

```bash
git clone https://github.com/lyduchuy1204/devsecops-roadmap.git
cd devsecops-roadmap
```

## Take a mock exam

```bash
labs/exam.sh start cka mock-1
```

This creates the clusters and prepares all tasks. It takes about five minutes. Then start the timer on the website.

- Each task names its context. Switch before you start: `kubectl config use-context kind-cka`.
- `docker exec -it cka-worker bash` opens a shell on a node. This is the `ssh` of the lab. Type `exit` to go back.
- Files that a task gives you or asks for are in `~/cka-mock-1/<task number>`.

Check your work at the end:

```bash
labs/exam.sh check cka mock-1
```

The last line is a result code. Paste it on the website to see your score for each domain.

Delete everything:

```bash
labs/exam.sh stop cka mock-1
```

## Practice single tasks

Name the tasks to start a smaller lab:

```bash
labs/exam.sh start cka mock-1 3 12
labs/exam.sh check cka mock-1 12
```

## What is different from the real exam

- The nodes are containers, not virtual machines. You cannot practice package upgrades with `apt`. The lesson [Cluster upgrade](https://roadmap.devopssolution.site/en/learn/kubernetes/cluster-setup/cluster-upgrade) covers them.
- You connect with `docker exec` and not with `ssh`.
- No Ingress or Gateway controller runs. Tasks about them check your objects.

## Problems

| Problem | Solution |
| --- | --- |
| `Docker is not running` | Start Docker Desktop, or `sudo systemctl start docker` on Linux |
| Pods stay `Pending` or nodes are slow | Give Docker more memory, or start fewer tasks at a time |
| `too many open files` in the logs of a node | Raise the inotify limits, see [kind: known issues](https://kind.sigs.k8s.io/docs/user/known-issues/#pod-errors-due-to-too-many-open-files) |
| The start fails in the middle | Run `labs/exam.sh stop cka mock-1`, then start again |

## Write a task

A task is a folder in `content/<track>/exams/<exam>/<mock>/`:

| File | Content |
| --- | --- |
| `task.json` | Cluster, domain, points, minutes, and lessons to review |
| `en.mdx`, `vi.mdx` | The task and its `<Solution>` |
| `setup.sh` | Creates the starting state |
| `check.sh` | Calls `check <points> "<text>" <command>` for each result |

The functions for both scripts are in [`lib/task.sh`](lib/task.sh). In GitHub Actions, `scripts/test-mock-exam.mjs` starts the lab, runs the code blocks of each solution, and fails when the solution does not get all points. So every published solution works on a real cluster.
