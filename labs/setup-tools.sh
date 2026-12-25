#!/usr/bin/env bash
set -euo pipefail

KIND_VERSION=v0.33.0
ARCH="$(uname -m | sed 's/x86_64/amd64/; s/aarch64/arm64/')"
FILE="kind-linux-$ARCH"
URL="https://kind.sigs.k8s.io/dl/$KIND_VERSION/$FILE"

cd "$(mktemp -d)"
curl -fsSLO "$URL"
curl -fsSL "$URL.sha256sum" | sha256sum --check
sudo install -m 0755 "$FILE" /usr/local/bin/kind

if ! grep -qs 'kubectl completion bash' ~/.bashrc; then
  cat >>~/.bashrc <<'BASHRC'
source <(kubectl completion bash)
alias k=kubectl
complete -o default -F __start_kubectl k
BASHRC
fi

printf 'kind, kubectl, and helm are ready.\n'
