
# Stage 1: Official Docker CLI and Compose plugin
FROM docker:cli AS docker-cli

# Stage 2: Jenkins with Java 21
FROM jenkins/jenkins:lts-jdk21

# Install Docker CLI and Docker Compose plugin
USER root

COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker

RUN mkdir -p /usr/local/lib/docker/cli-plugins

COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-compose /usr/local/lib/docker/cli-plugins/docker-compose

RUN chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# Return to Jenkins user
USER jenkins
