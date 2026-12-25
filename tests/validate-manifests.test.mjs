import assert from "node:assert/strict"
import { test } from "node:test"

import { createKubernetesSchema, findManifestProblems } from "../scripts/lib/kubernetes-schema.mjs"
import { readManifestBlocks } from "../scripts/lib/lesson-manifests.mjs"
import { checkManifest, validateManifests } from "../scripts/lib/manifest-validator.mjs"
import { createSite } from "./support/site.mjs"

const API = "io.k8s.api"
const QUANTITY = "io.k8s.apimachinery.pkg.api.resource.Quantity"
const INT_OR_STRING = "io.k8s.apimachinery.pkg.util.intstr.IntOrString"
const LESSON = "content/demo/modules/01-start/02-second"

const text = { type: "string" }
const integer = { type: "integer" }
const textMap = { type: "object", additionalProperties: text }
const reference = (name) => ({ $ref: `#/definitions/${name}` })
const list = (items) => ({ type: "array", items })
const object = (properties, required = []) => ({ type: "object", properties, required })
const kind = (group, version, name, properties, required) => ({
  ...object({ apiVersion: text, kind: text, metadata: reference("Meta"), ...properties }, required),
  "x-kubernetes-group-version-kind": [{ group, version, kind: name }],
})

const schema = createKubernetesSchema({
  definitions: {
    Meta: object({ name: text, labels: textMap }),
    [QUANTITY]: text,
    [INT_OR_STRING]: text,
    Container: object(
      {
        name: text,
        port: reference(INT_OR_STRING),
        memory: reference(QUANTITY),
        volumeMounts: list(object({ name: text })),
      },
      ["name"],
    ),
    PodSpec: object({ containers: list(reference("Container")), volumes: list(object({ name: text })) }, [
      "containers",
    ]),
    [`${API}.core.v1.Pod`]: kind("", "v1", "Pod", { spec: reference("PodSpec") }),
    [`${API}.core.v1.Secret`]: kind("", "v1", "Secret", {
      data: { type: "object", additionalProperties: { type: "string", format: "byte" } },
    }),
    [`${API}.apps.v1.Deployment`]: kind("apps", "v1", "Deployment", {
      spec: object(
        {
          replicas: integer,
          selector: object({
            matchLabels: textMap,
            matchExpressions: list(object({ key: text, operator: text, values: list(text) }, ["key", "operator"])),
          }),
          template: object({ metadata: reference("Meta"), spec: reference("PodSpec") }),
        },
        ["selector", "template"],
      ),
    }),
  },
})

const pod = (container, spec = {}) => ({
  apiVersion: "v1",
  kind: "Pod",
  spec: { containers: [{ name: "web", ...container }], ...spec },
})
const check = (manifest, block = {}) => checkManifest(manifest, { title: null, isPatch: false, ...block }, schema)

test("accepts a correct manifest", () => {
  assert.deepEqual(findManifestProblems(schema, pod({ port: 80, memory: "64Mi" })), [])
  assert.deepEqual(findManifestProblems(schema, pod({ port: "http", memory: 0.5 })), [])
})

test("reports wrong fields, types, and quantities", () => {
  const cases = [
    [pod({ image: "nginx" }), "Pod.spec.containers[0].image: unknown field"],
    [pod({ name: null }), "Pod.spec.containers[0].name: required field is missing"],
    [pod({ name: 5 }), "Pod.spec.containers[0].name: must be of type string, not 5"],
    [pod({ port: true }), "Pod.spec.containers[0].port: must be an integer or a string"],
    [pod({ memory: "64MB" }), 'Pod.spec.containers[0].memory: "64MB" is not a quantity'],
    [pod({}, { containers: {} }), "Pod.spec.containers: must be a list"],
    [{ ...pod(), spec: [] }, "Pod.spec: must be an object"],
    [
      { apiVersion: "v1", kind: "Secret", data: { password: "pass-word" } },
      "Secret.data.password: must be base64 text",
    ],
  ]
  for (const [manifest, problem] of cases) assert.deepEqual(findManifestProblems(schema, manifest), [problem])
})

test("reports a selector that does not match and a mount without a volume", () => {
  const template = { metadata: { labels: { app: "api" } }, spec: pod({ volumeMounts: [{ name: "data" }] }).spec }
  const spec = { selector: { matchLabels: { app: "web" } }, template }
  assert.deepEqual(check({ apiVersion: "apps/v1", kind: "Deployment", spec }).problems, [
    "Deployment: selector app=web does not match the labels of the Pod template",
    'Deployment: container "web" mounts "data", which is not a volume',
  ])
})

test("checks the match expressions of a selector", () => {
  const problemsOf = (...matchExpressions) => {
    const template = { metadata: { labels: { app: "web" } }, spec: { containers: [{ name: "web" }] } }
    const manifest = { apiVersion: "apps/v1", kind: "Deployment", spec: { selector: { matchExpressions }, template } }
    return check(manifest).problems
  }
  const app = (operator, ...values) => ({ key: "app", operator, values })

  assert.deepEqual(problemsOf(app("In", "web", "api"), app("NotIn", "db"), app("Exists")), [])
  assert.deepEqual(problemsOf({ key: "tier", operator: "DoesNotExist" }), [])
  assert.deepEqual(problemsOf(app("In", "api")), [
    "Deployment: selector app In api does not match the labels of the Pod template",
  ])
  assert.equal(problemsOf(app("NotIn", "web"), app("DoesNotExist"), { key: "tier", operator: "Exists" }).length, 3)
})

test("reports a wrong type in place of a volume list", () => {
  const manifest = { apiVersion: "v1", kind: "Pod", spec: { containers: [{ name: "web" }], volumes: {} } }
  const { problems } = check(manifest)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /volumes/)
})

test("does not need all fields in a patch, but checks the fields that it has", () => {
  const patch = { apiVersion: "apps/v1", kind: "Deployment", spec: { replicas: "3" } }
  assert.deepEqual(check(patch, { isPatch: true }).problems, [
    'Deployment.spec.replicas: must be of type integer, not "3"',
  ])
  assert.equal(check(patch).problems.length, 3)
})

test("knows custom resources, removed API versions, and legacy examples", () => {
  const custom = { apiVersion: "example.com/v1", kind: "Website" }
  const removed = { apiVersion: "apps/v1beta1", kind: "Deployment" }
  assert.deepEqual(check(custom), { status: "skipped", problems: [] })
  assert.deepEqual(check({ apiVersion: "v1", kind: "Config" }), { status: "skipped", problems: [] })
  assert.match(check(removed).problems[0], /apps\/v1beta1 Deployment is not in the Kubernetes API/)
  assert.match(check({ ...removed, apiVersion: "app/v1" }).problems[0], /app\/v1 Deployment is not in/)
  assert.deepEqual(check(removed, { title: "legacy.yaml" }), { status: "skipped", problems: [] })
})

test("finds manifests in YAML blocks and in shell commands", () => {
  const content = "cat <<'EOF' | kubectl apply -f -\napiVersion: v1\nkind: Pod\nEOF\necho done"
  const { blocks, problems } = readManifestBlocks([
    { line: 1, lang: "yaml", content: "apiVersion: v1\nkind: Pod\n---\napiVersion: v1\nkind: Secret" },
    { line: 9, lang: "bash", content },
    { line: 20, lang: "yaml", content: "spec:\n  replicas: 2" },
    { line: 30, lang: "yaml", content: "apiVersion: v1\nkind: {{ .Values.kind }}" },
    { line: 40, lang: "yaml", content: "a: 1\na: 2" },
  ])
  assert.deepEqual(
    blocks.map(({ manifests }) => manifests.map(({ kind }) => kind)),
    [["Pod", "Secret"], ["Pod"], [], [], []],
  )
  assert.deepEqual(problems, [{ line: 40, message: "cannot read YAML: duplicated mapping key" }])
})

test("finds the patches that a Kustomization in the lesson names", () => {
  const kustomization = "apiVersion: kustomize.config.k8s.io/v1beta1\nkind: Kustomization\npatches:\n- path: env.yaml"
  const yaml = (title, content) => ({ line: 1, lang: "yaml", meta: `title="${title}" {2}`, content })
  const { blocks } = readManifestBlocks([
    yaml("overlays/prod/env.yaml", "apiVersion: apps/v1\nkind: Deployment"),
    yaml("overlays/prod/kustomization.yaml", kustomization),
    yaml("base/env.yaml", "apiVersion: apps/v1\nkind: Deployment"),
  ])
  assert.deepEqual(
    blocks.map(({ isPatch }) => isPatch),
    [true, false, false],
  )
})

test("checks the lessons of a Kubernetes track against its version", async (context) => {
  const site = createSite(context)
  const releases = []
  const loadSchema = async (release) => {
    releases.push(release)
    return schema
  }
  assert.equal((await validateManifests({ root: site.root, loadSchema })).manifestCount, 0)

  site.editJson("content/demo/track.json", (track) => (track.version = "Kubernetes v1.38"))
  site.append(`${LESSON}/en.mdx`, "```yaml\napiVersion: v1\nkind: Pod\nspec: {}\n```")
  const { report, manifestCount } = await validateManifests({ root: site.root, loadSchema })
  assert.equal(manifestCount, 1)
  assert.deepEqual(releases, ["1.38"])
  assert.deepEqual(report.errors, [`${LESSON}/en.mdx: line 12: Pod.spec.containers: required field is missing`])
})
