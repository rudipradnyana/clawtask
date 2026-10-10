FROM node:20-slim

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install all dependencies (need build tools)
RUN npm install

# Copy source code
COPY . .

# Build frontend and server
RUN npm run build

# Default environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
