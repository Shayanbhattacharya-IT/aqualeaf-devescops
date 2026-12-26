# Stage 1: Dependencies
FROM node:24-alpine AS dependencies

WORKDIR /app

# Copy dependency manifests first for Docker layer caching
COPY package.json package-lock.json ./

# Install production dependencies only
RUN npm ci --omit=dev


# Stage 2: Production
FROM node:24-alpine AS production

# Apply available Alpine security updates and remove npm tooling
RUN apk update && apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules/npm \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/data
ENV APP_TZ=Asia/Kolkata

# Copy installed production dependencies
COPY --from=dependencies /app/node_modules ./node_modules

# Copy application source
COPY server.js ./
COPY server/ ./server/
COPY public/ ./public/
COPY scripts/ ./scripts/
COPY package.json ./

# Prepare writable application data directory
RUN mkdir -p /data \
    && chown -R node:node /data \
    && chmod 700 /data

# Run with non-root privileges
USER node

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s \
    --timeout=5s \
    --start-period=15s \
    --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Start application directly through Node.js
CMD ["node", "server.js"]
