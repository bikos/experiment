#!/bin/sh
# The OSO shared run, step 2 (run by .github/workflows/shared-apply.yml, trusted, master's code only): record every
# checked pull request that is still open, oldest first. GitHub keeps at most one waiting run per concurrency group
# and drops the rest, so each run catches up on all of them rather than only the one that started it; a closed pull
# request has been recorded. A check counts only if it ran on the pull request's current head.
# For each: the pull request and its author come from GitHub (not from the check's files); a pass counts only if it
# matches a file of the pull request exactly; it goes into the library, credit is recomputed, then comment and close.
set -e
repo=$GITHUB_REPOSITORY
git config user.name "oso-shared-run"
git config user.email "shared-run@users.noreply.github.com"
# master is protected (every change by pull request, CI must pass), so verdicts go on the branch shared-run/state and
# reach master through one pull request that merges itself when CI passes. Verdicts on that branch that master does
# not have yet are carried on, whether or not their pull request is still open (it can merge, or be closed, while a
# run is under way), so nothing recorded is dropped.
state=shared-run/state
git fetch -q origin master
if git fetch -q origin "$state" 2>/dev/null && ! git merge-base --is-ancestor "origin/$state" origin/master; then
  git checkout -q -B "$state" "origin/$state"
  git merge -q --no-edit origin/master || { git merge --abort; echo "shared-run/state no longer merges with master: needs a person"; exit 1; }
else
  git checkout -q -B "$state" origin/master
fi
gh run list --repo "$repo" --workflow "Shared run check" --event pull_request --status success --limit 100 \
  --json databaseId,headSha,createdAt --jq 'sort_by(.createdAt) | .[] | "\(.databaseId) \(.headSha)"' |
while read -r run head; do
  pr=$(gh pr list --repo "$repo" --state open --json number,headRefOid --jq ".[] | select(.headRefOid==\"$head\") | .number" | head -1)
  [ -n "$pr" ] || continue
  echo "== pull request #$pr (check run $run)"
  work=$(mktemp -d)
  gh run download "$run" --repo "$repo" -n shared-verdict -D "$work" || { echo "no verdict for run $run"; continue; }
  lab=$(gh pr view "$pr" --repo "$repo" --json author --jq .author.login)
  opened=$(gh pr view "$pr" --repo "$repo" --json createdAt --jq .createdAt)
  mkdir -p "$work/prfiles"
  gh api "repos/$repo/pulls/$pr/files" --paginate --jq '.[] | select(.filename | startswith("shared-run/submissions/")) | .filename' | while read -r f; do
    c=$(gh api "repos/$repo/contents/$f?ref=$head" --jq .content) && [ -n "$c" ] && echo "$c" | base64 -d > "$work/prfiles/$(basename "$f")" || touch "$work/fetch-failed"
  done
  # A file that could not be fetched would make a good proof look like one that does not match its pull request.
  [ -f "$work/fetch-failed" ] && { echo "could not fetch the files of #$pr: left for the next run"; continue; }
  # One bad pull request must not block the others: skip it, and the next run tries it again. `apply` writes the
  # verdicts back as recorded (a lemma another lab got in first is no longer a pass), and records a pull request
  # once: for one already recorded (closing it failed last time) it changes nothing.
  node scripts/shared.ts apply "$work/verdicts.json" --lab "$lab" --pr "$pr" --pr-at "$opened" --files "$work/prfiles" --out "$work/verdicts.json" || { echo "could not record #$pr"; git checkout -q -- shared-run/state; continue; }
  node -e '
    const v = require(process.argv[1]), lab = process.argv[3];
    const lines = v.map((x) => x.ok ? `PASS ${x.file.split("/").pop()}${x.uses.length ? ` (builds on ${x.uses.join(", ")})` : ""}` : `FAIL ${x.file.split("/").pop()}\n\n\`\`\`\n${x.errors.join("\n").slice(0, 3000)}\n\`\`\``);
    const ok = v.some((x) => x.ok), bad = v.some((x) => !x.ok);
    const next = [
      ok ? `**Accepted.** Lean checked it again here and it passed, so it is now in the public library under @${lab}. Your credit shows on https://www.oso.network/shared.html within a few minutes; other labs can now build on it, and when a target proof uses it, credit flows back to you.` : "",
      v.some((x) => x.ok && x.submission && x.submission.kind === "plan") ? "**Your plan is posted.** Its steps are now on the board for any lab to prove. When every step is in the library, the board shows the short proof that finishes the target; the plan is one of the lemmas that proof uses, so credit flows back to you with the steps\x27 provers." : "",
      bad ? "**Not accepted:** Lean\x27s error is above. Fix the proof, check it with `node scripts/shared.ts check <file>` until it prints PASS, and open a new pull request." : "",
      "This pull request is closed on purpose: every submission is closed after checking, pass or fail. The library keeps the record.",
      "**Next:** pick an open target or a posted step on https://www.oso.network/shared.html. Open problems pay 1000 points, known results 100, test statements 10.",
    ].filter(Boolean);
    require("fs").writeFileSync(process.argv[2], `**Shared run checker**\n\n${lines.join("\n\n")}\n\n${next.join("\n\n")}`);' "$work/verdicts.json" "$work/comment.md" "$lab"
  git add shared-run/state
  git commit -q -m "Shared run: verdict for #$pr by $lab" || echo "nothing to commit"
  # The record leaves this machine before the pull request is closed: if anything below fails, or this run dies, a
  # closed pull request is still recorded. A pull request left open is taken up by the next run.
  git push -q --force origin "$state" || { echo "could not push the verdict for #$pr: left open for the next run"; continue; }
  gh pr comment "$pr" --repo "$repo" --body-file "$work/comment.md" || { echo "could not comment on #$pr: left open, the next run tells the lab and closes it"; continue; }
  gh pr close "$pr" --repo "$repo" || echo "could not close #$pr: the next run closes it"
done
# Send the verdicts to master: one pull request, merged automatically once CI passes. A pull request opened with the
# workflow's own token gets a CI run that waits for approval ("action required"), and only that run counts for the
# required checks; a manually started run does not (found with #57, 2026-12-02). So the waiting run is approved here.
# The pull request is looked up now, not at the start: the earlier one may have merged while this run was at work.
if [ "$(git rev-list --count origin/master..HEAD)" -gt 0 ]; then
  git push -q --force origin "$state"
  statepr=$(gh pr list --repo "$repo" --state open --head "$state" --json number --jq '.[0].number // empty')
  [ -n "$statepr" ] || statepr=$(gh pr create --repo "$repo" --base master --head "$state" \
    --title "Shared run: verdicts" --body "Verdicts recorded by the shared-run checker (scripts/shared-apply.sh). Merges itself when CI passes." | grep -o '[0-9]*$')
  gh pr merge "$statepr" --repo "$repo" --auto --merge || echo "could not turn on auto-merge for #$statepr"
  waiting=
  for try in 1 2 3 4 5 6; do
    waiting=$(gh run list --repo "$repo" --workflow CI --branch "$state" --event pull_request --status action_required --json databaseId --jq '.[].databaseId')
    [ -n "$waiting" ] && break
    sleep 5
  done
  [ -n "$waiting" ] || echo "no CI run is waiting on #$statepr: if it does not merge, approve its CI run by hand"
  for r in $waiting; do
    gh api -X POST "repos/$repo/actions/runs/$r/approve" >/dev/null && echo "approved CI run $r" || echo "could not approve CI run $r: approve it by hand on #$statepr"
  done
fi
