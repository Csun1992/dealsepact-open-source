# Use an official Python base image
FROM python:3.12.8-bookworm

# Set environment variables to prevent Python from generating .pyc files and to use unbuffered output
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN echo "Acquire::http::Pipeline-Depth 0;" > /etc/apt/apt.conf.d/99custom && \
    echo "Acquire::http::No-Cache true;" >> /etc/apt/apt.conf.d/99custom && \
    echo "Acquire::BrokenProxy    true;" >> /etc/apt/apt.conf.d/99custom

# Conditionally install git if NODE_ENV is development
ARG BUILD_ENV=development
RUN if [ "$BUILD_ENV" = "development" ]; then \
    apt-get update && \
    apt-get install -y git && \
    apt-get clean; \
    fi

# Install dev only requirements. If this long we can make a separate requirements.txt
RUN if [ "$BUILD_ENV" = "development" ]; then \
    pip install --no-cache-dir ruff mypy; \
    fi

# Install Tesseract and other dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    libtesseract-dev \
    poppler-utils \
    libgl1 \
    libglib2.0-0 \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Set the working directory in the container
WORKDIR /app/flaskapp

# Copy the requirements file into the container
COPY requirements.txt /app/flaskapp

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code into the container
COPY . /app/flaskapp/

# Expose the Flask default port
EXPOSE 5000

CMD ["hypercorn", "--bind", "0.0.0.0:5000", "--reload", "run:app"]
