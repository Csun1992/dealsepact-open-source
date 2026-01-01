FROM caddy:latest

# Install bash (for sed)
RUN apk add --no-cache bash

# Define a build argument for HOST_DOMAIN; this must be passed during build
ARG HOST_DOMAIN

# Copy the Caddyfile template into the image
COPY Caddyfile.template /etc/caddy/Caddyfile.template

# Generate the final Caddyfile by replacing the placeholder with the build arg value
RUN sed "s/\${HOST_DOMAIN}/$HOST_DOMAIN/g" /etc/caddy/Caddyfile.template > /etc/caddy/Caddyfile && \
  rm /etc/caddy/Caddyfile.template

# Start Caddy using the generated Caddyfile
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
