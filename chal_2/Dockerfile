FROM node:20-alpine

WORKDIR /app

COPY app .

RUN npm i

EXPOSE 3333

CMD ["node", "app.js"]