import test from "node:test";
import assert from "node:assert/strict";
import { entitlementVersion, plans, planIncludes } from "../packages/shared/src/plans.ts";

test("version-two quotas match the authoritative monthly matrix", () => {
  assert.equal(entitlementVersion, 2);
  assert.deepEqual(Object.values(plans).map(Object.values), [
    [0, 1, 3, 0, 1, 0, 0],
    [19, 3, 300, 20, 2, 0, 0],
    [49, 10, 1500, 75, 5, 30, 5],
    [99, 30, 5000, 200, 10, 100, 20],
  ]);
});

test("every premium capability starts at its specified tier", () => {
  for (const [tier, features] of [
    [1, ["monitoring", "rootCauses", "regressions", "github", "exports", "ai"]],
    [2, ["journeys", "manualTests", "acr"]],
    [3, ["branding", "clientPortals"]],
  ]) {
    for (const feature of features) {
      Object.keys(plans).forEach((plan, index) =>
        assert.equal(planIncludes(plan, feature), index >= tier),
      );
    }
  }
});
