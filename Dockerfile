FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Next.js writes optimized images to .next while it runs as the unprivileged user.
RUN npm run build && chown -R node:node .next

ENV NODE_ENV=production
USER node
EXPOSE 3000

# Both database steps are safe to repeat, so the container can run them on every start.
CMD ["sh", "-c", "npm run db:setup && npm start"]
