#!/bin/sh
# Vercel build script to ensure Prisma is generated

echo "🔨 Starting Vercel build..."

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

# Build the NestJS application
echo "🏗️ Building NestJS application..."
npm run build

echo "✅ Build completed successfully!"
