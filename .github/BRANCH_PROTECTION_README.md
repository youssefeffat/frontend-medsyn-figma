# Branch protection — how to run the workflow

This repository includes a workflow and helper script to apply branch protection to a branch (for example `main`). Use one of the two approaches below.

Prerequisites
- You must be an administrator of the repository.
- Create a Personal Access Token (PAT) with `repo` scope (classic token) or an equivalent fine-grained token that grants repository admin rights to update branch protection.

Option A — Run the GitHub Action (recommended)
1. Add a repository secret named `BRANCH_PROTECTION_TOKEN`:
   - Go to the repository → Settings → Secrets and variables → Actions → New repository secret.
   - Name: `BRANCH_PROTECTION_TOKEN`
   - Value: paste your PAT

2. Run the workflow:
   - Go to the repository → Actions → "Apply Branch Protection" workflow → Run workflow.
   - Set inputs (defaults are `branch=main`, `allowed_user=youssefeffat`, `require_code_owner_review=true`, `required_approving_review_count=1`, `enforce_admins=true`).

Option B — Run the helper script locally
1. Create a PAT as described above.
2. Run the helper script from the repo root (example):

```bash
GITHUB_TOKEN=ghp_xxx .github/set-branch-protection.sh youssefeffat frontend-medsyn-figma main youssefeffat
```

Notes & troubleshooting
- If the API returns 403 or 401, verify the PAT permissions and that the secret is correctly set.
- The repository already contains a CODEOWNERS file at `.github/CODEOWNERS` to request code-owner reviews. Enable "Require review from Code Owners" in the branch rule or set `require_code_owner_reviews=true` when running the workflow.
- To allow other users or teams to push/merge after approvals, include their usernames or team slugs in the workflow's `allowed_user` input or modify the `restrictions` section.

Files of interest
- Workflow: `.github/workflows/branch-protection.yml`
- Helper script: `.github/set-branch-protection.sh`
- CODEOWNERS: `.github/CODEOWNERS`
