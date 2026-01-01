#!/usr/bin/env bash

# Ensure script is run in correct directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CURRENT_DIR="$(pwd)"

if [[ "$SCRIPT_DIR" != "$CURRENT_DIR" ]]; then
    echo "Please run this script from its own directory ($SCRIPT_DIR)."
    exit 1
fi

git pull
git submodule update --init --recursive
git submodule foreach --recursive git lfs install
git lfs pull
git submodule foreach --recursive git lfs pull

docker compose up --build -d
docker image prune -f

# Remove images that are not running in docker compose
docker image prune -a -f \
  --filter "dangling=false" \
  --filter "label!=com.docker.compose.project"

docker builder prune -f \
  --filter "unused=true"

# Get available disk space in GB
AVAILABLE_GB=$(df --output=avail -BG / | tail -n 1 | tr -d 'G ')

# Check if available space is less than 7GB
if [[ $AVAILABLE_GB -lt 7 ]]; then
    echo "Low disk space: ${AVAILABLE_GB}GB available. Running 'docker builder prune -f' ..."
    docker builder prune -f
fi
