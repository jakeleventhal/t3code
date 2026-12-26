# Retained closed PRs

Include these sources after all open PRs authored by jakeleventhal:

| PR                                                       | Feature                                            |
| -------------------------------------------------------- | -------------------------------------------------- |
| [#9262](https://github.com/pingdotgg/t3code/pull/9262)   | Render standalone media links inline               |
| [#6514](https://github.com/pingdotgg/t3code/pull/6514)   | Discover named dev server URLs, including Portless |
| [#8471](https://github.com/pingdotgg/t3code/pull/8471)   | Open tapped terminal links on iOS and Android      |
| [#8562](https://github.com/pingdotgg/t3code/pull/8562)   | Show linked dev servers on mobile                  |
| [#26261](https://github.com/pingdotgg/t3code/pull/26261) | Keep Live Activity status aligned with the inbox   |
| [#35309](https://github.com/pingdotgg/t3code/pull/35309) | Configure a separate background delivery relay     |
| [#35318](https://github.com/pingdotgg/t3code/pull/35318) | Keep agent widgets updated in the background       |

The last three were closed by the maintainers on December 24, 2026 as out of
scope for upstream, not because main replaced them. Do not reopen them or drop
them because they are closed. Their maintained fork branches are
`fix/live-activity-desktop-parity-upstream`, `feat/background-relay-configuration`
and `t3code/agent-widget-background-refresh-v2`. Integrate all three before
replaying `personal-background-delivery-fix`, which builds on #35309 and #35318.

Snapshot each PR's metadata and head:

```bash
PR_NUMBER=9262 # repeat for each number in the table
gh pr view "$PR_NUMBER" --repo pingdotgg/t3code \
  --json number,state,headRefOid,headRefName,headRepository,headRepositoryOwner,title,url
```

Use the PR metadata to identify Jake's corresponding fork branch. Fetch and
freeze that branch's current head as the maintained source, keeping the original
GitHub PR head for provenance. If the branch no longer exists, fetch the frozen
`refs/pull/<number>/head` from upstream as its starting point and recreate the
same fork branch after source preparation. Do not assume a closed PR's pull ref
will follow later pushes to its source branch.

Rebase the maintained branch onto frozen upstream main, resolve conflicts,
validate, and push with an explicit lease before freezing the final integration
SHA. Future runs fetch that updated fork branch, preserving its conflict fixes
instead of replaying the historical closed PR head. Inspect and remove unrelated
old integration history during the first normalization; preserve the intended
feature and any relevant later fixes. Follow [source-sync.md](source-sync.md).

Closed PRs remain explicit sources. A reopened PR is included once through the
open set using its actual current head. Record verified behavior already implemented
by main as superseded instead of restoring duplicate code.
