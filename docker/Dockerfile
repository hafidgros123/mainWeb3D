FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS frontend-build
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY
COPY . .
RUN npm run build

FROM node:22-alpine AS frontend
WORKDIR /app
COPY --from=frontend-build /app/dist ./dist
RUN npm install serve
EXPOSE 3000
CMD ["npx", "serve", "-s", "dist", "-l", "3000"]

FROM dependencies AS api
WORKDIR /app
ENV NODE_ENV=production
COPY wrangler.toml ./
COPY worker ./worker
COPY src/three/animations.ts ./src/three/animations.ts
EXPOSE 3001
CMD ["npx", "wrangler", "dev", "--ip", "0.0.0.0", "--port", "3001"]
