#!/bin/sh
set -e

# This script is executed when the Docker container starts.

# The following migration command is commented out because the database schema
# is managed manually ("database-first" workflow with `prisma db pull`).
# In this workflow, the application should not attempt to run migrations on startup.
# echo "Running database migrations..."
# pnpm prisma migrate deploy

# 2. Start the application
# This is the command that was originally in the Dockerfile's CMD.
# exec "$@" allows the container to receive signals properly (e.g., from docker stop).
echo "Starting the application..."
exec "$@" 