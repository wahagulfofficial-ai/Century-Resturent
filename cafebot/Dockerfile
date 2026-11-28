# CafeBot backend server.
# Build from the cafebot/ folder:  docker build -t cafebot cafebot
# Run:  docker run -p 3001:3001 --env-file cafebot/.env -v cafebot-orders:/var/data cafebot
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3001 \
    ORDERS_FILE=/var/data/orders.json \
    TRUST_PROXY=true

# Only what the server needs. Secrets (.env) and saved orders are never copied in.
COPY backend/ ./backend/
COPY prompts/ ./prompts/
COPY data/menu.json data/promotions.json ./data/

# Confirmed orders are written here. Mount a persistent disk or volume at /var/data.
RUN mkdir -p /var/data
VOLUME /var/data

EXPOSE 3001
WORKDIR /app/backend
CMD ["node", "server.ts"]
