#!/usr/bin/env bash
set -euo pipefail

# Update and install prerequisites
sudo apt-get update -y
sudo apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release

# Add Docker’s official GPG key
if [ ! -d "/etc/apt/keyrings" ]; then
  sudo mkdir -p /etc/apt/keyrings
fi

curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --batch --yes --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up the repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Update package index with new repo and install Docker Engine and CLI
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Verify Docker installation
if ! command -v docker &> /dev/null; then
    echo "Docker installation failed."
    exit 1
fi

# At this point, Docker Compose v2 is installed as a plugin and can be accessed via:
# docker compose version
# If you prefer the standalone docker-compose (v1), you can install it as shown below.

# Install docker-compose v1 (optional)
# This is only needed if you specifically require the older, standalone compose binary.
DOCKER_COMPOSE_VERSION="1.29.2"
sudo curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" \
    -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify docker-compose installation
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose installation failed (if you opted to install the v1 binary)."
else
    echo "Docker Compose (v1) installed successfully."
fi

# Add current user to the docker group so you can run docker without sudo
# (You may need to log out and back in for this to take effect)
sudo usermod -aG docker "${USER}"

sudo systemctl start docker
sudo systemctl enable docker

echo "Docker and Docker Compose installation completed successfully."
echo "You may need to log out and back in to use Docker without sudo."
