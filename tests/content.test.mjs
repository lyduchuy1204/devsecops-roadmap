import assert from "node:assert/strict"
import path from "node:path"
import { test } from "node:test"

import { createSite } from "./support/site.mjs"

test("finds a track that was unknown before", async (context) => {
  const workingDir = process.cwd()
  context.after(() => process.chdir(workingDir))
  const site = createSite(context)
  process.chdir(site.root)
  process.env.NODE_ENV = "production"
  const { getTrack } = await import("../src/lib/content.ts")

  assert.equal(getTrack("later"), null)
  assert.equal(getTrack(path.join("..", "demo")), null)
  site.copy("content/demo", "content/later")
  assert.equal(getTrack("later").lessons.length, 2)
  assert.equal(getTrack("later"), getTrack("later"))
})
