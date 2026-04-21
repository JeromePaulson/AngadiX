# Stage 1: Build & Dependencies
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
# Run TypeScript compilation -> generates /dist
RUN npm run build 

# Stage 2: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY package.json package-lock.json* ./
# Only install production dependencies for a lighter container weight
RUN npm ci --omit=dev

# Grab the compiled standard JS files
COPY --from=builder /app/dist ./dist

# Provide script folder if migrations need to run post-deployment securely (optional fallback)
COPY --from=builder /app/src/scripts ./src/scripts
COPY --from=builder /app/migrations ./migrations

EXPOSE 5000

# Execute raw node compilation skipping heavy dev tools
CMD ["node", "dist/app.js"]
