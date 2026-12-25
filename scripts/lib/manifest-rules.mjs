const SELECTOR_KINDS = new Set(["DaemonSet", "Deployment", "ReplicaSet", "StatefulSet"])

const expressionRules = {
  In: (labels, { key, values = [] }) => values.includes(labels[key]),
  NotIn: (labels, { key, values = [] }) => !values.includes(labels[key]),
  Exists: (labels, { key }) => key in labels,
  DoesNotExist: (labels, { key }) => !(key in labels),
}

function findPodSpec({ kind, spec }) {
  if (kind === "Pod") return spec
  const template = spec?.jobTemplate?.spec?.template ?? spec?.template
  return template?.spec
}

function findSelectorProblems({ kind, spec }) {
  if (!SELECTOR_KINDS.has(kind)) return []
  const labels = spec?.template?.metadata?.labels ?? {}
  const { matchLabels, matchExpressions } = spec?.selector ?? {}
  const pairs = Object.entries(matchLabels ?? {})
    .filter(([name, value]) => labels[name] !== value)
    .map(([name, value]) => `${name}=${value}`)
  const expressions = (matchExpressions ?? [])
    .filter((expression) => expressionRules[expression.operator]?.(labels, expression) === false)
    .map(({ key, operator, values = [] }) => [key, operator, values.join(", ")].filter(Boolean).join(" "))
  return [...pairs, ...expressions].map(
    (rule) => `${kind}: selector ${rule} does not match the labels of the Pod template`,
  )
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
