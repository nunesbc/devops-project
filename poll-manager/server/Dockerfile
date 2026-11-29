# Base Image
FROM node:18-alpine

WORKDIR /usr/app
# install dependencies
COPY package*.json ./
RUN npm install
COPY . .

# Default command
CMD ["sh", "-c", "npx sequelize-cli db:migrate || true && node server.js"]
EXPOSE 3000