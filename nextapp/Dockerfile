# Use Node.js 20.17 as the base image
FROM node:20.17

RUN npm install -g pm2

RUN echo "Acquire::http::Pipeline-Depth 0;" > /etc/apt/apt.conf.d/99custom && \
    echo "Acquire::http::No-Cache true;" >> /etc/apt/apt.conf.d/99custom && \
    echo "Acquire::BrokenProxy    true;" >> /etc/apt/apt.conf.d/99custom

# Conditionally install if BUILD_ENV is development
ARG BUILD_ENV=development
RUN if [ "$BUILD_ENV" = "development" ]; then \
    apt-get update && \
    apt-get install -y --no-install-recommends \
    git \
    python3 \
    python3-venv && \
    python3 -m venv /opt/venv && \
    /opt/venv/bin/pip install --no-cache-dir datamodel-code-generator && \
    apt-get clean && rm -rf /var/lib/apt/lists/*; \
    fi

# Add venv to PATH so the installed datamodel-code-generator is accessible
ENV PATH="/opt/venv/bin:$PATH"

RUN apt-get update \ 
    && apt-get install -y netcat-openbsd \
    && apt-get install -y wget software-properties-common \
    && ARCH=$(dpkg --print-architecture) \
    && wget https://github.com/jgm/pandoc/releases/download/3.6.2/pandoc-3.6.2-1-${ARCH}.deb \
    && dpkg -i pandoc-3.6.2-1-${ARCH}.deb \
    && rm pandoc-3.6.2-1-${ARCH}.deb \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory inside the container
WORKDIR /app/nextapp

# Copy package.json and package-lock.json into the container
COPY package.json package-lock.json ./

# Copy the Prisma folder into the container
COPY prisma ./prisma

# Install dependencies
RUN npm install

# Copy the rest of the application code into the container
COPY . .

# Expose next port
EXPOSE 3000

ARG SKIP_ENV_VALIDATION=false
RUN if [ "$BUILD_ENV" = "production" ]; then \
    npm run build; \
    fi

COPY wait-for-db.sh /app/nextapp/wait-for-db.sh
RUN chmod +x /app/nextapp/wait-for-db.sh

# Run the development server with hot reload
CMD ["pm2", "start", "ecosystem.config.cjs", "--no-daemon"]
