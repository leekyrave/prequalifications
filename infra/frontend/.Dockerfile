FROM node:22-alpine AS builder

WORKDIR /usr/src/app

COPY frontend/package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline

COPY shared/ /usr/src/shared/
COPY frontend/ ./

RUN --mount=type=cache,target=/usr/src/app/node_modules/.vite \
    npm run build

FROM nginx:alpine
COPY --from=builder /usr/src/app/dist /usr/share/nginx/html
COPY frontend/conf.d /etc/nginx/conf.d/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]