#!/usr/bin/env bash
# Vercel "Ignored Build Step" (vercel.json `ignoreCommand`).
# Exit 1 = build, exit 0 = skip.
#
# Production always builds. A preview builds only for a branch with an open
# pull request, so pushes to work-in-progress branches do not pile up
# deployments (each one keeps its functions in Functions Storage).
#
# VERCEL_GIT_PULL_REQUEST_ID is empty when the commit was pushed before the PR
# was opened: push again or redeploy from the dashboard to get that preview.

if [ "$VERCEL_ENV" = "production" ]; then
    exit 1
fi

if [ -n "$VERCEL_GIT_PULL_REQUEST_ID" ]; then
    exit 1
fi

echo "Preview without an open pull request: skipping the build."
exit 0
