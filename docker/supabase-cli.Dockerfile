# Node + the docker client, so the Supabase CLI can start its sibling containers through the host socket.
FROM node:24-bookworm-slim
COPY --from=docker:cli /usr/local/bin/docker /usr/local/bin/docker
