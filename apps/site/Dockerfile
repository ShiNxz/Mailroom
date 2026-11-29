# syntax=docker/dockerfile:1
#
# apps/site: the marketing site, built with Bun, served by Node from Next's standalone output. Every page
# is static, so it needs no other service.
#
# Build context = repo root, Dockerfile = apps/site/Dockerfile. Locally, from the repo root:
#   docker build -f apps/site/Dockerfile --build-arg SITE_URL=https://mailroom.example.com -t mailroom-site .
#
# SITE_URL is the site's public address. It is baked into the static pages (canonical URL, sitemap, share
# cards), so it is a build argument: changing it takes a rebuild. Listens on PORT, 3000.

# ---------------------------------------------------------------------------
FROM oven/bun:1.4.4-slim AS deps
WORKDIR /app
COPY package.json bun.lock ./
COPY apps/server/package.json apps/server/
COPY apps/web/package.json apps/web/
COPY apps/site/package.json apps/site/
COPY packages/shared/package.json packages/shared/
COPY packages/sdk/package.json packages/sdk/
RUN --mount=type=cache,target=/root/.bun/install/cache,sharing=locked \
	bun install --frozen-lockfile --filter @mailroom/site

# ---------------------------------------------------------------------------
# Only here to hand its node binary to the build stage: `next build` runs on the same Node as the
# runtime image below.
FROM node:26.12.1-trixie-slim AS node

# ---------------------------------------------------------------------------
FROM deps AS build
ARG SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1 \
	NEXT_OUTPUT=standalone \
	SITE_URL=${SITE_URL}
# The oven/bun image's `node` is a symlink to bun at the end of PATH; the real Node goes first.
# Node 25+ links libatomic, which the node image ships and the slim bun image doesn't.
RUN apt-get update \
	&& apt-get install -y --no-install-recommends libatomic1 \
	&& rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY tsconfig.base.json ./
COPY apps/site apps/site
# next build type-checks too, so a type error fails the image. It also downloads the Geist fonts.
RUN bun run --cwd apps/site build

# ---------------------------------------------------------------------------
# The standalone folder mirrors the monorepo (apps/site/server.js next to a traced node_modules).
# .next/static and public/ are not part of the trace and are copied in.
FROM node:26.12.1-trixie-slim AS runtime
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/site/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/site/.next/static ./apps/site/.next/static
COPY --from=build --chown=node:node /app/apps/site/public ./apps/site/public
# HOSTNAME: Docker sets it to the container id, and Next's standalone server binds to it.
ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	PORT=3000 \
	HOSTNAME=0.0.0.0
WORKDIR /app/apps/site
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
	CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/robots.txt', { signal: AbortSignal.timeout(4000) }).then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
