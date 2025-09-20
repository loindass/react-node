# --------------------------
# 1. Base Image
# --------------------------
FROM node:20-slim

# --------------------------
# 2. Install System Dependencies
# --------------------------
RUN apt-get update && apt-get install -y \
    libreoffice \
    poppler-utils \
    ghostscript \
    default-jre \
    tesseract-ocr \
    tesseract-ocr-eng \
    unzip \
    wget \
    && rm -rf /var/lib/apt/lists/*

# --------------------------
# 3. Install Tabula for PDF table extraction
# --------------------------
RUN wget https://github.com/tabulapdf/tabula-java/releases/download/v1.0.5/tabula-1.0.5-jar-with-dependencies.jar \
    -O /usr/local/bin/tabula.jar

# --------------------------
# 4. Set working directory
# --------------------------
WORKDIR /app

# --------------------------
# 5. Copy package.json and install Node deps
# --------------------------
COPY package*.json ./
RUN npm install --production

# --------------------------
# 6. Copy source code
# --------------------------
COPY . .

# --------------------------
# 7. Create necessary directories
# --------------------------
RUN mkdir -p /tmp/uploads

# --------------------------
# 8. Expose app port
# --------------------------
EXPOSE 5000

# --------------------------
# 9. Start app
# --------------------------
CMD ["node", "server.js"]