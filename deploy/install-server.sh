#!/usr/bin/env bash

# Ensure script is run in correct directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CURRENT_DIR="$(pwd)"

if [[ "$SCRIPT_DIR" != "$CURRENT_DIR" ]]; then
    echo "Please run this script from its own directory ($SCRIPT_DIR)."
    exit 1
fi

if [[ $EUID -ne 0 ]]; then
    echo "Please run this script as root (use sudo)."
    exit 1
fi

git submodule update --init --recursive
sudo apt-get update -y
sudo apt install -y git-lfs
git lfs install
git submodule foreach --recursive git lfs install
git lfs pull
git submodule foreach --recursive git lfs pull

echo "============== INSTALL SERVER: Installing Docker =============="
./install-docker.sh

sudo chown -R $USER ~/

echo "============== INSTALL SERVER: Starting docker compose =============="
docker compose up --build -d
