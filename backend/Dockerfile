FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /build

# The dependencies stay cached until a pom.xml changes
COPY pom.xml .
COPY abstractioncode/pom.xml abstractioncode/
COPY adapters/pom.xml adapters/
COPY application/pom.xml application/
COPY domain/pom.xml domain/
COPY plugins/pom.xml plugins/
RUN mvn --batch-mode --no-transfer-progress dependency:go-offline

COPY . .
RUN mvn --batch-mode --no-transfer-progress -DskipTests package

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /build/plugins/target/plugins-*.jar app.jar
USER nobody
EXPOSE 8080
# Small servers need a few minutes to start it
HEALTHCHECK --interval=15s --timeout=5s --start-period=5m --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/api/actuator/health
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "app.jar"]
