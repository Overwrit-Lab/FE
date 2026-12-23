# 테스트는 build 단계, 배포는 runtime 단계를 쓴다.
FROM node:24.24.0-slim AS build
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .

FROM build AS package
RUN npm run build

FROM node:24.24.0-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=package --chown=node:node /workspace/.next/standalone ./
COPY --from=package --chown=node:node /workspace/.next/static ./.next/static
COPY --from=package --chown=node:node /workspace/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
