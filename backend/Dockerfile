
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

COPY . .

RUN mkdir -p uploads logs && chown -R node:node /app

ENV NODE_ENV=production

USER node

EXPOSE 5000

CMD ["node", "server.js"]
