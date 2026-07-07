# Node LTS em Debian slim (glibc) — compatível com os binários do oracledb.
# O projeto usa oracledb em "thin mode", então NÃO precisa do Oracle Instant Client.
FROM node:20-slim

# Diretório da aplicação dentro do container
WORKDIR /app

# Roda em modo produção
ENV NODE_ENV=production

# Copia manifests primeiro para aproveitar o cache de camadas
COPY package*.json ./

# Instala só as dependências de produção
RUN npm install --omit=dev && npm cache clean --force

# Copia o restante do código-fonte
COPY . .

# A aplicação escuta em process.env.PORT (padrão 3000)
EXPOSE 3000

# Executa como usuário não-root (já incluso na imagem node)
USER node

# Comando de start (mesmo do package.json)
CMD ["node", "src/server.js"]
