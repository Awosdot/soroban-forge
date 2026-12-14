import test from "node:test";
import assert from "node:assert/strict";

import {
  LOCK_SECONDS,
  LoginLimiter,
  MAX_FAILURES,
  SESSION_SECONDS,
  createSession,
  hashPassword,
  isSameOrigin,
  isValidSession,
  verifyPassword,
} from "./session.ts";
import { interestByIssue, latestReviews, mergeBlocker, summarizeChecks, type MergeFacts } from "./logic.ts";

const SECRET = "a".repeat(40);
const NOW = 1_800_000_000;

test("a password matches only its own hash", () => {
  const stored = hashPassword("correct horse battery staple");
  assert.match(stored, /^scrypt:[\w-]+:[\w-]+$/);
  assert.equal(verifyPassword("correct horse battery staple", stored), true);
  assert.equal(verifyPassword("correct horse battery stapl", stored), false);
  assert.equal(verifyPassword("anything", "plain-text-password"), false);
  assert.equal(verifyPassword("anything", "scrypt:short:short"), false);
});

test("a session lasts twelve hours and cannot be forged", () => {
  const session = createSession(SECRET, NOW);
  assert.equal(isValidSession(session, SECRET, NOW + 60), true);
  assert.equal(isValidSession(session, SECRET, NOW + SESSION_SECONDS), false);
  assert.equal(isValidSession(session, "b".repeat(40), NOW + 60), false);
  const [, signature] = session.split(".");
  assert.equal(isValidSession(`${NOW + 10 * SESSION_SECONDS}.${signature}`, SECRET, NOW + 60), false);
  assert.equal(isValidSession(undefined, SECRET, NOW), false);
  assert.equal(isValidSession("garbage", SECRET, NOW), false);
});

test("changes are only accepted from the site's own pages", () => {
  assert.equal(isSameOrigin("https://forge.example", "forge.example"), true);
  assert.equal(isSameOrigin("http://localhost:3000", "localhost:3000"), true);
  assert.equal(isSameOrigin("https://evil.example", "forge.example"), false);
  assert.equal(isSameOrigin(null, "forge.example"), false);
  assert.equal(isSameOrigin("not a url", "forge.example"), false);
});

test("five wrong passwords lock that visitor out for fifteen minutes", () => {
  const limiter = new LoginLimiter();
  for (let i = 0; i < MAX_FAILURES - 1; i++) limiter.failed("1.2.3.4", NOW);
  assert.equal(limiter.secondsLocked("1.2.3.4", NOW), 0);
  limiter.failed("1.2.3.4", NOW);
  assert.equal(limiter.secondsLocked("1.2.3.4", NOW), LOCK_SECONDS);
  assert.equal(limiter.secondsLocked("5.6.7.8", NOW), 0);
  assert.equal(limiter.secondsLocked("1.2.3.4", NOW + LOCK_SECONDS), 0);
  limiter.failed("1.2.3.4", NOW + LOCK_SECONDS);
  assert.equal(limiter.secondsLocked("1.2.3.4", NOW + LOCK_SECONDS), 0, "the count starts again after a lock");
  limiter.succeeded("1.2.3.4");
  assert.equal(limiter.secondsLocked("1.2.3.4", NOW), 0);
});

test("checks are counted as passed, failed or still running", () => {
  const summary = summarizeChecks([
    { name: "build", status: "completed", conclusion: "success" },
    { name: "docs", status: "completed", conclusion: "skipped" },
    { name: "lint", status: "completed", conclusion: "failure" },
    { name: "test", status: "in_progress", conclusion: null },
  ]);
  assert.deepEqual(summary, { passed: 2, failed: 1, pending: 1, failing: ["lint"] });
});

test("a reviewer's latest verdict wins, and comments do not undo an approval", () => {
  const verdicts = latestReviews([
    { user: { login: "ana" }, state: "CHANGES_REQUESTED" },
    { user: { login: "ana" }, state: "APPROVED" },
    { user: { login: "ana" }, state: "COMMENTED" },
    { user: { login: "ben" }, state: "COMMENTED" },
    { user: null, state: "APPROVED" },
  ]);
  assert.deepEqual(verdicts, { ana: "APPROVED" });
});

test("people who asked are listed per issue, oldest first, without bots or maintainers", () => {
  const comment = (issue: number, login: string, at: string, type = "User") => ({
    issue_url: `https://api.github.com/repos/o/r/issues/${issue}`,
    user: { login, type },
    created_at: at,
  });
  const interest = interestByIssue(
    [
      comment(7, "zoe", "2026-12-03T00:00:00Z"),
      comment(7, "amy", "2026-12-01T00:00:00Z"),
      comment(7, "zoe", "2026-12-04T00:00:00Z"),
      comment(7, "Meet-hybrid", "2026-12-02T00:00:00Z"),
      comment(7, "drips-wave", "2026-12-02T00:00:00Z", "Bot"),
      comment(9, "dependabot[bot]", "2026-12-02T00:00:00Z"),
    ],
    ["meet-hybrid"]
  );
  assert.deepEqual(interest.get(7), ["amy", "zoe"]);
  assert.equal(interest.has(9), false);
});

test("merging is refused with a plain reason until GitHub would accept it", () => {
  const ready: MergeFacts = {
    base: "develop",
    draft: false,
    mergeableState: "clean",
    checks: { passed: 5, failed: 0, pending: 0, failing: [] },
    approvals: 1,
  };
  assert.equal(mergeBlocker(ready), null);
  assert.match(mergeBlocker({ ...ready, base: "main" }) ?? "", /Only pull requests into develop/);
  assert.equal(mergeBlocker({ ...ready, draft: true }), "Still a draft");
  assert.equal(mergeBlocker({ ...ready, checks: { passed: 4, failed: 1, pending: 0, failing: ["lint"] } }), "Failing: lint");
  assert.equal(mergeBlocker({ ...ready, checks: { passed: 4, failed: 0, pending: 1, failing: [] } }), "Checks are still running");
  assert.equal(mergeBlocker({ ...ready, mergeableState: "dirty" }), "Has merge conflicts");
  assert.match(mergeBlocker({ ...ready, mergeableState: "behind" }) ?? "", /update the branch/);
  assert.equal(mergeBlocker({ ...ready, approvals: 0 }), "Needs an approving review");
  assert.equal(mergeBlocker({ ...ready, mergeableState: "blocked" }), "Blocked by branch protection");
});
