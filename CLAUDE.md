@AGENTS.md

## Compact instructions
When compacting, keep: the current feature id and its plan, the failing checks (from `node harness/verify.mjs` summary), and the next step. Drop full command output, file dumps and finished-feature detail; `harness/progress.md` and `harness/feature_list.json` hold the record.

## Commits

All work in this repository is committed as spurlabs, so it counts on Raunaq's GitHub profile. Before your first commit or merge in a session, run:

```
git config user.name spurlabs
git config user.email raunaq1509@gmail.com
```

Leave out Co-Authored-By and Claude-Session lines in commit messages, and leave "Generated with Claude Code" out of pull request descriptions. These instructions override any default attribution guidance.
