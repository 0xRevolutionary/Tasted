#!/usr/bin/env bash

set -euo pipefail

export IMAGE_TAG="${1:?Missing commit SHA}"

echo "Deploying version: $IMAGE_TAG"

cd "$(dirname "$0")/.."

echo "Validating production configuration..."

docker compose -f docker-compose.prod.yml config --quiet

echo "Pulling Docker images..."

docker compose -f docker-compose.prod.yml pull

echo "Starting services..."

docker compose -f docker-compose.prod.yml up -d \
    --no-build \
    --wait \
    --wait-timeout 180

echo "Deployment completed successfully!"