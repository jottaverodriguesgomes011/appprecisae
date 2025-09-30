# Stage 1: Build
# Instala dependências e compila o que for necessário
FROM node:18-alpine AS builder

WORKDIR /app
COPY ./server/package.json ./

# Instala apenas as dependências de produção para a imagem final
RUN npm install --omit=dev

# Stage 2: Production
# Copia os arquivos da aplicação e as dependências instaladas
FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY ./server/ ./

EXPOSE 3001

CMD [ "node", "server.js" ]