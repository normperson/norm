#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# This is a static HTML project with no dependencies to install.
# Hook is a no-op but ensures the session environment is ready.
echo "Session start hook: static HTML project, no dependencies to install."
