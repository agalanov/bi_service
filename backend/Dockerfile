FROM node:20-alpine

WORKDIR /app

# Установка зависимостей системы
RUN apk add --no-cache python3 make g++

# Копирование package файлов
COPY package*.json ./

# Установка зависимостей
RUN npm ci --only=production && npm cache clean --force

# Копирование исходного кода
COPY . .

# Сборка приложения
RUN npm run build

# Очистка dev-зависимостей
RUN rm -rf node_modules && npm ci --only=production && npm cache clean --force

EXPOSE 3000

CMD ["node", "dist/main"]
