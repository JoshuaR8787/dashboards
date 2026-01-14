FROM node:18-alpine

WORKDIR /app

# Copiar package.json si existe (o instalar dependencias mínimas si las hay)
# En este caso parece que usa módulos core de node (http, url)
# Si tuviera package.json, descomentar las siguientes líneas:
# COPY package*.json ./
# RUN npm install

COPY . .

EXPOSE 3000

CMD ["node", "api_server/http_server.js"]
