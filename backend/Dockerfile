# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install system deps required by Prisma on Alpine and then install dependencies
# Prisma requires OpenSSL and some compatibility libraries in Alpine images.
RUN apk add --no-cache --virtual .build-deps \
	python3 make g++ build-base openssl openssl-dev libc6-compat ca-certificates bash && \
	npm ci

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install runtime system deps and production dependencies
RUN apk add --no-cache openssl libc6-compat ca-certificates bash && \
	npm ci --only=production && \
	# remove apk cache (no-op with --no-cache) and keep image small
	true

# Copy built files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Expose port
EXPOSE 3001

# Start application
CMD ["npm", "start"]
