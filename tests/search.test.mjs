import assert from "node:assert/strict"
import { test } from "node:test"

import { createSearchEngine, searchLessons } from "../src/lib/search-engine.ts"
import { normalizeText, splitTerms } from "../src/lib/search-text.ts"

function document(id, title, heading, words) {
  return { id, url: `/vi/learn/${id}`, title, heading, module: "Demo", snippet: "", words }
}

const engine = createSearchEngine([
  document("demo/setup/backup", "Backup và restore etcd", "", ""),
  document("demo/setup/backup#backup", "Backup và restore etcd", "Backup etcd", "etcdctl snapshot save"),
  document("demo/setup/backup#plan", "Backup và restore etcd", "Kế hoạch backup", "etcd"),
  document("demo/security/rbac", "RBAC", "", "quyen"),
  document("demo/workloads/pods", "Pods", "", ""),
  document("demo/workloads/deployments", "Deployments", "", "pod"),
])

function ids(query, locale = "vi") {
  return searchLessons(engine, query, locale).map((result) => result.id)
}

test("removes accents and keeps the letters", () => {
  assert.equal(normalizeText("Phân quyền Đủ"), "phan quyen du")
})

test("splits text into terms without short words and plural endings", () => {
  assert.deepEqual(splitTerms("a Pods, `kubectl logs` --pod-network-cidr ingress"), [
    "pod",
    "kubectl",
    "log",
    "pod",
    "network",
    "cidr",
    "ingress",
  ])
})

test("ranks the lesson above its sections", () => {
  assert.deepEqual(ids("etcd backup").slice(0, 1), ["demo/setup/backup"])
  assert.equal(ids("etcd backup").length, 3)
})

test("finds lessons with Vietnamese terms, with and without accents", () => {
  assert.equal(ids("sao luu etcd")[0], "demo/setup/backup")
  assert.equal(ids("Sao lưu etcd")[0], "demo/setup/backup")
  assert.equal(ids("phan quyen")[0], "demo/security/rbac")
})

test("prefers the lesson title over text", () => {
  assert.deepEqual(ids("pod", "en"), ["demo/workloads/pods", "demo/workloads/deployments"])
})

test("gives no result when a word does not exist", () => {
  assert.deepEqual(ids("etcd zzqqxx"), [])
})
