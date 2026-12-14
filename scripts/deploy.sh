#!/usr/bin/env bash
#
# Vortex Hormones — deploy to Cloudflare Pages.
#
#   1. Builds the static site into dist/
#   2. Creates (or reuses) the Cloudflare Pages project
#   3. Deploys dist/ (plus functions/) to Cloudflare Pages
#   4. Attaches vortexhormones.com and www.vortexhormones.com
#
# AUTHENTICATION — pick one, never hard-code a token:
#
#   a) Interactive, recommended for a human:
#        npx wrangler login
#
#   b) Token in the environment, for CI:
#        export CLOUDFLARE_API_TOKEN=...   # Pages:Edit + Account:Read
#        export CLOUDFLARE_ACCOUNT_ID=...  # optional, auto-detected
#
# Flags:
#   --skip-domains   deploy but do not touch custom domains
#   --dry-run        build and report, change nothing remote
#
set -euo pipefail

CF_PROJECT="${CF_PROJECT:-vortex-hormones}"
CUSTOM_DOMAIN="${CUSTOM_DOMAIN:-vortexhormones.com}"
PRODUCTION_BRANCH="${PRODUCTION_BRANCH:-main}"

SKIP_DOMAINS=0
DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --skip-domains) SKIP_DOMAINS=1 ;;
    --dry-run)      DRY_RUN=1 ;;
    -h|--help)      sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "Unknown flag: $arg" >&2; exit 1 ;;
  esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
info() { printf '  \033[2m%s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
die()  { printf '\033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
step() { echo; bold "▸ $*"; }

# --------------------------------------------------------------- build

step "Building"
npm run build >/dev/null
PAGE_COUNT=$(find dist -name '*.html' | wc -l | tr -d ' ')
ok "built $PAGE_COUNT pages into dist/"

if [ "$DRY_RUN" -eq 1 ]; then
  echo
  bold "Dry run — nothing was deployed."
  info "Would deploy to Pages project '$CF_PROJECT'"
  info "Would serve at:  https://$CUSTOM_DOMAIN"
  exit 0
fi

# ------------------------------------------------------------ auth check

step "Checking Cloudflare authentication"
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then
  ok "using CLOUDFLARE_API_TOKEN from the environment"
elif npx --yes wrangler whoami >/dev/null 2>&1; then
  ok "using the authenticated wrangler session"
else
  die "Not authenticated. Run 'npx wrangler login', or export CLOUDFLARE_API_TOKEN (Pages:Edit + Account:Read)."
fi

# --------------------------------------------------------------- project

step "Cloudflare Pages — $CF_PROJECT"
if npx --yes wrangler pages project list 2>/dev/null | grep -qw "$CF_PROJECT"; then
  ok "project already exists"
else
  info "creating project…"
  npx --yes wrangler pages project create "$CF_PROJECT" \
    --production-branch "$PRODUCTION_BRANCH" \
    && ok "project created" \
    || die "could not create project '$CF_PROJECT'"
fi

# ---------------------------------------------------------------- deploy

step "Deploying"
# functions/ is picked up automatically and bundled as Pages Functions.
npx --yes wrangler pages deploy dist \
  --project-name "$CF_PROJECT" \
  --branch "$PRODUCTION_BRANCH" \
  --commit-dirty=true
ok "deployed"

# --------------------------------------------------------- custom domains

if [ "$SKIP_DOMAINS" -eq 0 ]; then
  step "Custom domains"
  for domain in "$CUSTOM_DOMAIN" "www.$CUSTOM_DOMAIN"; do
    if npx --yes wrangler pages domain add "$CF_PROJECT" "$domain" >/dev/null 2>&1; then
      ok "$domain attached"
    else
      warn "$domain — already attached, or needs attaching in the dashboard"
    fi
  done
  info "Only the Pages hostname records are touched. MX/SPF/DKIM/DMARC are left alone."
fi

# ---------------------------------------------------------------- report

echo
bold "Done."
info "Preview: https://$CF_PROJECT.pages.dev"
info "Live:    https://$CUSTOM_DOMAIN  (DNS/SSL may take a few minutes)"
echo
warn "The contact form stays inert until these are set as Pages secrets:"
info "  RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL"
info "Until then it tells patients to call 470-239-3974 rather than failing silently."
echo
