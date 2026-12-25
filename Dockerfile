FROM node:24-alpine

WORKDIR /app

# The proxy uses only Node's built-in modules. Copy the build-free frontend
# and the proxy so the image can run independently of a host checkout.
COPY index.html app.js heatmap.js kingdom-blocks.js styles.css server.js migration-proxy.cjs ./
COPY locales ./locales
COPY assets ./assets

ENV HOST=0.0.0.0
ENV PORT=6080

EXPOSE 6080

CMD ["node", "server.js"]
