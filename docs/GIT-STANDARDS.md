# 1. 🎯 Purpose

- These rules apply to:

- Ensure a clear, readable, and searchable git history.

- Reduce merge conflicts.

- Support stable CI/CD operation.

- Create consistency among team members.

- Make it easy to trace changes per task.

# 2. Branch Naming Rules

<ISSUE-ID>

## 📌 Meaning:

- ISSUE-ID is the backlog task name.

## Examples:

✅ Correct:

- GTRF-1200

❌ Incorrect:

- feature/add_login
- fix-pagination
- ba-test
- update-code

# 3. Commit Rules (Conventional Commits)

The project uses Conventional Commits, with requirements:

- type is required
- scope is required
- subject should be clear

## Commit format

```bash
<type>(<scope>): <subject>
```

## Type

| Type     | Meaning                              |
| -------- | ------------------------------------ |
| feat     | New feature                          |
| fix      | Bug fix                              |
| docs     | Documentation updates                |
| style    | Code formatting, no logic changes    |
| refactor | Code changes without behavior change |
| perf     | Performance improvements             |
| test     | Tests                                |
| chore    | Build, config, scripts               |
| ci       | CI/CD                                |
| build    | Build system                         |
| revert   | Revert commit                        |

## Example commit

```bash
feat(auth): add login API
```

# 4. ✔️ Checklist before creating a PR

- [ ] Commit message follows format <type>(<scope>): <subject>

- [ ] Ran formatter (Prettier, ESLint)

- [ ] No unnecessary files committed: .env, build, .DS_Store

- [ ] Reviewed your own code

- [ ] Tested all related flows

- [ ] No remaining console.log

- [ ] PR description clearly explains changes

- [ ] No more than 10 commits (if more → squash)
