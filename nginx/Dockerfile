FROM nginx:stable-alpine3.24-slim

RUN apk add --no-cache openssl

RUN rm -f /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/nginx.conf

COPY cert-setup.sh .

RUN chmod +x cert-setup.sh

RUN ./cert-setup.sh

CMD ["nginx", "-g", "daemon off;"]
