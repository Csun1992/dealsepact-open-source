#!/bin/sh

# Wait for the database to be ready
echo "Waiting for database to be ready..."
until nc -z -v -w30 db 5432; do
  echo "Waiting for database connection..."
  sleep 1
done

# Run Prisma migrations
echo "Database is ready. Running Prisma migrations..."
npx prisma migrate dev

# Start the Next.js server
exec "$@"
