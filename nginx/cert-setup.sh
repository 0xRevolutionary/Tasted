#!/bin/sh
set -e

mkdir -p /etc/nginx/tls

cd /etc/nginx/tls

openssl req -x509 -sha256 -nodes -newkey rsa:2048 -days 365 \
  -keyout localhost.key -out localhost.crt \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
