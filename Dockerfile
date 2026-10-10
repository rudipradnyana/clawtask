FROM node:20-slim

WORKDIR /app

# Copy dependency files
COPY package*.json ./
COPY .npmrc ./

# Install runtime dependencies only with legacy-peer-deps
RUN npm install --omit=dev --legacy-peer-deps

# Copy build outputs, public files, and empty data dir
COPY dist ./dist
COPY server.js ./
COPY public ./public
RUN mkdir -p ./data

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
