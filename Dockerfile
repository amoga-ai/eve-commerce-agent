FROM node:24-slim
RUN corepack enable
WORKDIR /app
COPY . .
ARG DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN pnpm install --frozen-lockfile && pnpm exec eve build
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "node scripts/db-migrate.ts && pnpm exec eve start --host 0.0.0.0"]