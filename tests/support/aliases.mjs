import { existsSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath } from "node:url"

const SOURCE = new URL("../../src/", import.meta.url)
const EMPTY_MODULE = "data:text/javascript,"
const ENDINGS = [".ts", ".tsx", "/index.ts", "/index.tsx"]

function findSourceFile(specifier) {
  const candidates = ENDINGS.map((ending) => new URL(`${specifier.slice(2)}${ending}`, SOURCE))
  return candidates.find((url) => existsSync(fileURLToPath(url)))?.href
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return { url: EMPTY_MODULE, shortCircuit: true }
    const file = specifier.startsWith("@/") ? findSourceFile(specifier) : undefined
    return nextResolve(file ?? specifier, context)
  },
})
