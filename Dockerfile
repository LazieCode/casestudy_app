FROM node:22-bullseye AS builder

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
# Dummy DATABASE_URL needed only for `prisma generate` at build time.
# It doesn't need to be reachable; runtime DATABASE_URL is provided by docker-compose.
ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mydb?schema=public"

# Install dependencies first (better cache)
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source
COPY . .

# Generate Prisma client (outputs to app/generated/prisma)
RUN npx prisma generate

# Build Next.js app
RUN npm run build

# --- Runtime image ---
FROM node:22-bullseye AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy built app and node_modules from builder
COPY --from=builder /app .

EXPOSE 3000

CMD ["npm", "run", "start"]
