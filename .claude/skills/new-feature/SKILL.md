---
name: new-feature
description: Team workflow to build a build module end-to-end (plan, branch, contract, implement, test, review, PR). Invoke with /new-feature <description>.
disable-model-invocation: true
argument-hint: <build module or feature, e.g. "BM-04 parties and catalogue">
---

# New feature: $ARGUMENTS

Follow these steps in order. Do not skip the approval step.

1. **Understand.** Read `CLAUDE.md`, `docs/ROADMAP.md`, and the code areas involved. Then read the
   spec for this module in `spec/Comptaty_V0_livraison/fonctionnalites-md/` (and `spec/DECISIONS.md`)
   and open the matching `ECR-xx` screens in `spec/Comptaty_V0_livraison/html/Comptaty_V0.html`. Load the
   `accounting-domain` skill if the feature touches accounting data. The spec is the law — we
   implement, we do not redesign.
2. **Plan.** Write a short plan: goal, the `V0-XXX-nn` features and `RG-XXX-nnn` rules covered, the
   contract, data model changes, API endpoints, the `ECR-xx` screens to reproduce, edge cases,
   tests, and the "Done when" criteria taken from the roadmap. Save it to
   `docs/plans/<branch-name>.md`.
3. **STOP and ask the human to approve the plan.** Adjust until approved.
4. **Branch.** `git switch dev && git pull && git switch -c feat/<short-name>` — always from an
   up-to-date `dev`. Use a worktree if another session is running:
   `git worktree add ../Comptaty-<name> -b feat/<name> dev`.
5. **Contract first.** Write the zod schemas in `comptaty/src/lib/contracts` and get them agreed by the
   three developers before any screen. The generated client follows.
6. **Implement** in small steps: contract → Prisma model + migration with its RLS SQL → service
   and tests → controller → screens. Run the tests after each step. The migration needs the other
   two developers' review.
7. **Test.** Use the `test-writer` subagent for missing coverage, especially property tests for
   money logic and an isolation test per new table.
8. **Review.** Run `security-reviewer`, and `ledger-auditor` if money, documents, VAT or
   migrations changed. Fix every CRITICAL item.
9. **Finish.** Summarise what changed, what was tested, and any open questions. Propose a
   conventional commit message in English, with no AI attribution. Ask before committing or
   pushing, then:
   `git push -u origin feat/<name>` and `gh pr create --base dev`.

## Never

- Never commit on, push to, or merge into `dev` or `main`. Never force-push. Never merge a PR.
- Never open a PR against `main` — `main` is the repository default, so `--base dev` is mandatory
  and the `guard-main` workflow closes anything else.
- Never create a `hotfix/` branch unless the manager asks.
