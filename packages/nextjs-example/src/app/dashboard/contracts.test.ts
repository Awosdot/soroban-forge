import assert from "node:assert/strict";
import test from "node:test";

import { CONTRACTS } from "./contracts.ts";

test("dashboard includes all six deployed contract clients", () => {
  assert.equal(CONTRACTS.length, 6);
  assert.deepEqual(
    CONTRACTS.map(({ id }) => id).sort(),
    ["dao", "escrow", "royalties", "subscriptions", "vesting", "wallet"],
  );
  for (const contract of CONTRACTS) {
    assert.match(contract.contractId, /^C[A-Z2-7]{55}$/);
    assert.ok(contract.crate.length > 0);
    assert.ok(contract.client.endsWith(".Client"));
    assert.ok(contract.sourceHref.startsWith("https://github.com/"));
  }
});

test("interactive links only point to existing contract demo routes", () => {
  const demos = CONTRACTS.filter((contract) => contract.demoHref);
  assert.deepEqual(
    demos.map(({ demoHref }) => demoHref).sort(),
    ["/escrow", "/multisig", "/subscriptions", "/vesting"],
  );
});
