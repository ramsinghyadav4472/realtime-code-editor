# Build the frontend [dist folder]
# copy the dist folder content in backend/public folder

FROM node:20-alpine as frontend-builder

COPY ./frontend /app

WORKDIR  /app

RUN npm install

RUN npm run build



FROM node:20-alpine

COPY ./backend /app

WORKDIR /app

RUN npm install 

COPY --from=frontend-builder /app/dist /app/public

EXPOSE 5000

CMD ["node", "server.js"]