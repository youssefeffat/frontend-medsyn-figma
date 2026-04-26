#!/usr/bin/env bash
set -euo pipefail
# Usage:
#   GITHUB_TOKEN=ghp_xxx ./.github/set-branch-protection.sh OWNER REPO BRANCH USERNAME
# Example:
#   GITHUB_TOKEN=ghp_xxx ./.github/set-branch-protection.sh youssefeffat frontend-medsyn-figma main youssefeffat

if [ "$#" -ne 4 ]; then
  echo "Usage: GITHUB_TOKEN=... $0 OWNER REPO BRANCH USERNAME"
  exit 1
fi

OWNER="$1"
REPO="$2"
BRANCH="$3"
ALLOWED_USER="$4"

if [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "Set GITHUB_TOKEN environment variable with a PAT that has 'repo' (admin) scope."
  exit 1
fi

read -r -d '' PAYLOAD <<EOF
{
  "required_status_checks": null,
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": false,
    "require_code_owner_reviews": true,
    "required_approving_review_count": 1
  },
  "restrictions": {
    "users": ["$ALLOWED_USER"],
    "teams": []
  }
}
EOF

curl -sS -X PUT \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  "https://api.github.com/repos/$OWNER/$REPO/branches/$BRANCH/protection" \
  -d "$PAYLOAD"

echo "Branch protection request sent for $OWNER/$REPO:$BRANCH (check GitHub for result)."
