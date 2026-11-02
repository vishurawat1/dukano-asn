# Multi-stage Dockerfile for Dukanoo Order Tracking Platform
# 1. Build Client Frontend
FROM node:22-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# 2. Build Server Backend
FROM node:22-alpine AS server-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npm run build

# 3. Production Runner
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5005

# Copy production server dependencies and built code
COPY server/package*.json ./
RUN npm ci --omit=dev

COPY --from=server-builder /app/server/dist ./dist
COPY --from=server-builder /app/server/src/db/schema.sql ./dist/db/schema.sql
COPY --from=client-builder /app/client/dist ./public

EXPOSE 5005

CMD ["node", "dist/index.js"]
