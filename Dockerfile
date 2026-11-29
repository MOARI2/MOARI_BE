FROM node:24-slim

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node . .

# 업로드 파일 저장 경로 (실제 배포 시 볼륨 마운트 권장)
RUN mkdir -p uploads/clubs && chown -R node:node uploads

USER node

EXPOSE 3000

CMD ["node", "server.js"]
