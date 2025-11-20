FROM node:18-alpine AS builder

WORKDIR /app

# Copy package.json & lock
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all source
COPY . .

# Build NestJS dist
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

# Copy only necessary files for production
COPY package*.json ./

# Install only production deps
RUN npm install --only=production

# Copy compiled dist from builder
COPY --from=builder /app/dist ./dist

# Expose NestJS default port
EXPOSE 3000

# Start the app
CMD ["node", "dist/main.js"]
