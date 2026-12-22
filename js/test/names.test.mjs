import assert from "node:assert/strict"
import test from "node:test"

import { componentName, exportName } from "../dist/names.js"

test("icon names become identifiers", () => {
  assert.equal(exportName("heart"), "heart")
  assert.equal(exportName("arrow-right"), "arrowRight")
  assert.equal(exportName("2fa"), "_2fa")
  assert.equal(exportName("delete"), "delete_")
  assert.equal(exportName("arrow-down-0-1"), "arrowDown0_1")
  assert.equal(componentName("arrow-right"), "ArrowRight")
  assert.equal(componentName("2fa"), "_2fa")
  assert.equal(componentName("delete"), "Delete")
})
