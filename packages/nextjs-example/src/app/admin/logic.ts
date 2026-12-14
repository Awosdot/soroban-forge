export const MERGE_BASE = "develop";

export type CheckRun = { name: string; status: string; conclusion: string | null };
export type ChecksSummary = { passed: number; failed: number; pending: number; failing: string[] };

const OK = new Set(["success", "neutral", "skipped"]);

export function summarizeChecks(runs: CheckRun[]): ChecksSummary {
  const summary: ChecksSummary = { passed: 0, failed: 0, pending: 0, failing: [] };
  for (const run of runs) {
    if (run.status !== "completed") summary.pending += 1;
    else if (OK.has(run.conclusion ?? "")) summary.passed += 1;
    else {
      summary.failed += 1;
      summary.failing.push(run.name);
    }
  }
  return summary;
}

export type Review = { user: { login: string } | null; state: string; submitted_at?: string };

// Each reviewer's latest verdict; comments alone do not replace an earlier approval.
export function latestReviews(reviews: Review[]): Record<string, string> {
  const verdicts: Record<string, string> = {};
  for (const review of reviews) {
    const login = review.user?.login;
    if (!login || review.state === "COMMENTED" || review.state === "PENDING") continue;
    verdicts[login] = review.state;
  }
  return verdicts;
}

export type Comment = {
  issue_url: string;
  user: { login: string; type: string } | null;
  created_at: string;
};

// People who commented on an issue, oldest first, leaving out bots and maintainers.
export function interestByIssue(comments: Comment[], maintainers: string[]): Map<number, string[]> {
  const skip = new Set(maintainers.map((login) => login.toLowerCase()));
  const byIssue = new Map<number, string[]>();
  const sorted = [...comments].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const comment of sorted) {
    const login = comment.user?.login;
    if (!login || comment.user?.type === "Bot" || login.endsWith("[bot]") || skip.has(login.toLowerCase())) continue;
    const number = Number(comment.issue_url.split("/").pop());
    if (!Number.isInteger(number)) continue;
    const people = byIssue.get(number) ?? [];
    if (!people.includes(login)) people.push(login);
    byIssue.set(number, people);
  }
  return byIssue;
}

export type MergeFacts = {
  base: string;
  draft: boolean;
  mergeableState: string;
  checks: ChecksSummary;
  approvals: number;
};

// Why GitHub would refuse a merge, in plain words; null when it should go through.
export function mergeBlocker(facts: MergeFacts): string | null {
  if (facts.base !== MERGE_BASE) return `Only pull requests into ${MERGE_BASE} can be merged here`;
  if (facts.draft) return "Still a draft";
  if (facts.checks.failed > 0) return `Failing: ${facts.checks.failing.join(", ")}`;
  if (facts.checks.pending > 0) return "Checks are still running";
  if (facts.mergeableState === "dirty") return "Has merge conflicts";
  if (facts.mergeableState === "behind") return `Behind ${MERGE_BASE}: update the branch first`;
  if (facts.approvals === 0) return "Needs an approving review";
  if (facts.mergeableState === "blocked") return "Blocked by branch protection";
  if (facts.mergeableState === "unknown") return "GitHub is still checking for conflicts; refresh in a moment";
  return null;
}
