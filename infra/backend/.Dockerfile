FROM node:22-slim AS deps

WORKDIR /usr/src/backend

COPY backend/package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline


# Stage: Development
FROM node:22-slim AS dev

WORKDIR /usr/src/backend

COPY --from=deps /usr/src/backend/node_modules ./node_modules
COPY backend/package*.json ./
COPY shared/ /usr/src/shared/
COPY backend/ ./


# Stage: Builder
FROM node:22-slim AS builder

WORKDIR /usr/src/backend

COPY --from=deps /usr/src/backend/node_modules ./node_modules
COPY shared/ /usr/src/shared/
COPY backend/ ./

RUN npm run build


# Stage: Production
FROM node:22-slim AS production

WORKDIR /usr/src/backend

COPY --from=builder /usr/src/backend/dist ./dist
COPY --from=builder /usr/src/backend/package*.json ./

RUN npm ci --omit=dev

CMD ["node", "dist/backend/src/main.js"]