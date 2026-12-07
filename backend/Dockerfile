FROM node:24-alpine AS builder
WORKDIR /src
RUN npm install -g pnpm@12
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm ci
COPY . .
RUN pnpm run build

FROM node:24-alpine AS runner
WORKDIR /src
RUN npm install -g pnpm@12
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY --from=builder /src/dist ./dist
CMD [ "node", "dist/main.js" ]
