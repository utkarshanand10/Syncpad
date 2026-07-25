# Stage 1: Build the frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/Frontend
COPY Frontend/package*.json ./
RUN npm install

COPY Frontend ./
RUN npm run build


# Stage 2: Build the backend and serve
FROM node:20-alpine

# Set working directory to /app/Backend where the backend code will reside
WORKDIR /app/Backend

# Install backend dependencies
COPY Backend/package*.json ./
RUN npm install

# Copy backend code
COPY Backend ./

# Copy the built frontend static files from the previous stage
# The backend expects it inside the 'public' directory
COPY --from=frontend-builder /app/Frontend/dist ./public
# Expose port 3000 used by the backend
EXPOSE 3000

# Start the backend server
CMD ["npm", "start"]
