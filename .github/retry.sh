#!/usr/bin/env bash
# Runs a command up to three times. Only for downloads, which fail from time to time:
# repeating tests would hide that they are unreliable.
set -u

for attempt in 1 2 3; do
  "$@" && exit 0
  echo "::warning::Attempt $attempt failed: $*"
  sleep $((attempt * 10))
done
exit 1
