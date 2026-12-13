# Build stage: produces the runtime artifact without adding build tooling to the final image.
FROM docker.io/library/node:24-alpine AS build

WORKDIR /app

COPY package.json server.js ./
COPY scripts ./scripts

RUN npm run build


# Runtime stage: Node.js runtime plus the built server only.
FROM docker.io/library/node:24-alpine

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

# Remove tools only needed for building, keeping the runtime image small.
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx \
    /opt/yarn*

COPY --chown=node:node --from=build /app/dist/server.js ./server.js

USER node

EXPOSE 3000

CMD ["node", "server.js"]
