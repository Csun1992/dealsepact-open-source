# Deployment Steps

## Deployment

1. MIGRATE THE DB IF REQUIRED
2. cd cimple/deploy
3. ./deploy.sh

## Initial Server Setup

1. SSH into server
2. git config --global credential.helper store
3. git clone https://github.com/aidoraide/cimple
   - Enter your username and PAT
4. cd cimple
5. Get SSL certs into correct folder (see nginx section of deploy/docker-compose.yaml)
6. Set your env vars (see deploy/docker-compose.yaml for list)
7. cd deploy
8. sudo ./install-server.sh
9. Ensure DNS IP points to the correct server
