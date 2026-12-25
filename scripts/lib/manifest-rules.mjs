const SELECTOR_KINDS = new Set(["DaemonSet", "Deployment", "ReplicaSet", "StatefulSet"])

function findPodSpec({ kind, spec }) {
  if (kind === "Pod") return spec
  const template = spec?.jobTemplate?.spec?.template ?? spec?.template
  return template?.spec
}

function findSelectorProblems({ kind, spec }) {
  if (!SELECTOR_KINDS.has(kind)) return []
  const labels = spec?.template?.metadata?.labels ?? {}
  return Object.entries(spec?.selector?.matchLabels ?? {})
    .filter(([name, value]) => labels[name] !== value)
    .map(([name, value]) => `${kind}: selector ${name}=${value} does not match the labels of the Pod template`)
}

function findVolumeProblems(manifest) {
  const pod = findPodSpec(manifest)
  const claims = manifest.spec?.volumeClaimTemplates ?? []
  const volumes = new Set([...(pod?.volumes ?? []), ...claims.map(({ metadata }) => metadata)].map(({ name }) => name))
  return [...(pod?.initContainers ?? []), ...(pod?.containers ?? [])].flatMap((container) =>
    (container.volumeMounts ?? [])
      .filter(({ name }) => !volumes.has(name))
      .map(({ name }) => `${manifest.kind}: container "${container.name}" mounts "${name}", which is not a volume`),
  )
}

export function findRuleProblems(manifest) {
  return [...findSelectorProblems(manifest), ...findVolumeProblems(manifest)]
}
