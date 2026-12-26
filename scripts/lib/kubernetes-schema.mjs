import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"

const DOWNLOAD_TIMEOUT = 60_000
const DOWNLOAD_ATTEMPTS = 4
const RETRY_DELAY = 5_000
const INT_OR_STRING = "io.k8s.apimachinery.pkg.util.intstr.IntOrString"
const QUANTITY = "io.k8s.apimachinery.pkg.api.resource.Quantity"
const QUANTITY_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([KMGTPE]i|[numkMGTPE]|[eE][+-]?\d+)?$/
const BASE64_PATTERN = /^[A-Za-z0-9+/\s]*={0,2}\s*$/

const SCALAR_CHECKS = {
  string: (value) => typeof value === "string",
  integer: (value) => Number.isInteger(value),
  number: (value) => typeof value === "number",
  boolean: (value) => typeof value === "boolean",
}

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value)
const isEmpty = (value) => value === undefined || value === null
const isBase64 = (value) => value.includes("$(") || BASE64_PATTERN.test(value)
const refName = (schema) => schema.$ref?.split("/").at(-1)

export function createKubernetesSchema({ definitions }) {
  const kinds = new Map()
  const groups = new Set()
  for (const definition of Object.values(definitions)) {
    for (const { group, version, kind } of definition["x-kubernetes-group-version-kind"] ?? []) {
      groups.add(group)
      kinds.set(`${group ? `${group}/` : ""}${version} ${kind}`, definition)
    }
  }
  return { definitions, kinds, groups }
}

export function isBuiltInVersion({ groups }, apiVersion) {
  const group = apiVersion.includes("/") ? apiVersion.split("/")[0] : ""
  return groups.has(group) || !group.includes(".")
}

function findObjectProblems(value, schema, place, context) {
  if (!isObject(value)) return [`${place}: must be an object`]
  const names = Object.keys(value).filter((name) => !(context.partial && name.startsWith("$")))
  const required = context.partial ? [] : (schema.required ?? [])
  return [
    ...required.filter((name) => isEmpty(value[name])).map((name) => `${place}.${name}: required field is missing`),
    ...names.flatMap((name) => {
      const child = schema.properties?.[name] ?? schema.additionalProperties
      if (child) return findProblems(value[name], child, `${place}.${name}`, context)
      return schema.properties ? [`${place}.${name}: unknown field`] : []
    }),
  ]
}

function findProblems(value, schema, place, context) {
  if (isEmpty(value)) return []
  const name = refName(schema)
  if (name === INT_OR_STRING) {
    return Number.isInteger(value) || typeof value === "string" ? [] : [`${place}: must be an integer or a string`]
  }
  if (name === QUANTITY) {
    return QUANTITY_PATTERN.test(String(value)) ? [] : [`${place}: "${value}" is not a quantity`]
  }
  if (name) return findProblems(value, context.definitions[name], place, context)
  if (schema.type === "object") return findObjectProblems(value, schema, place, context)
  if (schema.type === "array") {
    if (!Array.isArray(value)) return [`${place}: must be a list`]
    return value.flatMap((item, index) => findProblems(item, schema.items, `${place}[${index}]`, context))
  }
  if (SCALAR_CHECKS[schema.type]?.(value) === false) {
    return [`${place}: must be of type ${schema.type}, not ${JSON.stringify(value)}`]
  }
  if (schema.format === "byte" && !isBase64(value)) return [`${place}: must be base64 text`]
  return []
}

export function findManifestProblems({ definitions, kinds }, manifest, { partial = false } = {}) {
  const definition = kinds.get(`${manifest.apiVersion} ${manifest.kind}`)
  return findProblems(manifest, definition, manifest.kind, { definitions, partial })
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT) })
  if (!response.ok) throw new Error(`cannot download ${url}: HTTP ${response.status}`)
  const text = await response.text()
  JSON.parse(text)
  return text
}

async function downloadWithRetry(url, attempts = DOWNLOAD_ATTEMPTS) {
  try {
    return await download(url)
  } catch (error) {
    if (attempts <= 1) throw error
    await sleep(RETRY_DELAY)
    return downloadWithRetry(url, attempts - 1)
  }
}

export async function loadKubernetesSchema(release) {
  const file = path.join(tmpdir(), `kubernetes-${release}-swagger.json`)
  if (!existsSync(file)) {
    const text = await downloadWithRetry(
      `https://raw.githubusercontent.com/kubernetes/kubernetes/release-${release}/api/openapi-spec/swagger.json`,
    )
    const partFile = `${file}.${process.pid}`
    writeFileSync(partFile, text)
    renameSync(partFile, file)
  }
  return createKubernetesSchema(JSON.parse(readFileSync(file, "utf8")))
}
