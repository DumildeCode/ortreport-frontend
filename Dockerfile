FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24-alpine AS site-build

WORKDIR /site

COPY website/package*.json ./
RUN npm ci

COPY website/ .
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ortreport/browser /usr/share/nginx/html
COPY --from=site-build /site/dist /usr/share/nginx/html/site

EXPOSE 80
