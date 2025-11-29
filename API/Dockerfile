FROM node:18-alpine

WORKDIR /usr/src/app

# 1. Copiamos primero el package.json
COPY package.json ./

# 2. Instalamos las dependencias (express, pg, etc.)
RUN npm install

# 3. Copiamos el resto del código (index.js)
COPY . .

# 4. Exponemos el puerto 3000
EXPOSE 3000

# 5. Comando para iniciar la API
CMD ["node", "index.js"]