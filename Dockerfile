FROM node:18-alpine
RUN npm install -g serve
WORKDIR /app
COPY index.html ./
COPY photo.jpg ./
EXPOSE 3000
CMD ["sh", "-c", "serve . -p ${PORT:-3000} -s"]
