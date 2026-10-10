FROM node:20-slim

WORKDIR /app

# Copy dependency files
COPY package*.json ./
COPY .npmrc ./

# Install runtime dependencies only with legacy-peer-deps
RUN npm install --omit=dev --legacy-peer-deps

# Copy pre-built frontend and compiled server
COPY dist ./dist
COPY server.js ./
COPY data ./data
COPY public ./public

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
