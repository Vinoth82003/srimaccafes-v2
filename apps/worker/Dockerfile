FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/worker/package.json ./apps/worker/

RUN npm install --workspace=apps/worker

COPY tsconfig.base.json ./
COPY apps/worker/tsconfig.json ./apps/worker/
COPY packages/shared/src ./packages/shared/src
COPY apps/worker/src ./apps/worker/src

RUN cd apps/worker && npx tsc

WORKDIR /app/apps/worker

EXPOSE 3001

CMD ["node", "dist/index.js"]
