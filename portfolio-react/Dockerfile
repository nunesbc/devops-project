# Use a lightweight Node.js image for building (customizable via ARG)
FROM node:18-alpine AS build
 
# Set the working directory inside the container
WORKDIR /app
 
# Copy package-related files first to leverage Docker's caching mechanism
COPY package*.json ./
 
# Install project dependencies using npm ci (ensures a clean, reproducible install)
RUN npm install
 
# Copy the rest of the application source code into the container
COPY . .

# Build the React.js application (outputs to /app/dist)
RUN npm run build
 
# Stage 2: Serve with Nginx
FROM nginx:alpine
# Remove the default Nginx content
RUN rm -rf /usr/share/nginx/html/*
# Copy the build from the first stage to the Nginx container
COPY --from=build /app/build /usr/share/nginx/html/
COPY default.conf /etc/nginx/conf.d/default.conf
# Expose port 80 for Nginx
EXPOSE 80
# Start Nginx
CMD ["nginx", "-g", "daemon off;"]