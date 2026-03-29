FROM node:22-slim AS deps

WORKDIR /usr/src/app

COPY backend/package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline


# Stage: Development
FROM node:22-slim AS dev

WORKDIR /usr/src/app

COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY backend/package*.json ./
COPY shared/ /usr/src/shared/
COPY backend/ ./


# Stage: Builder
FROM node:22-slim AS builder

WORKDIR /usr/src/app

COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY shared/ /usr/src/shared/
COPY backend/ ./

RUN npm run build


# Stage: Production
FROM node:22-slim AS production

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/package*.json ./

RUN npm ci --omit=dev

CMD [ "node", "dist/main.js" ]