FROM maven:3.9-eclipse-temurin-25-alpine AS build
WORKDIR /build

# The dependencies stay cached until pom.xml changes
COPY pom.xml .
RUN mvn --batch-mode --no-transfer-progress dependency:go-offline

COPY src src
RUN mvn --batch-mode --no-transfer-progress package \
  && java -Djarmode=tools -jar target/cashtrack.jar extract --layers --destination layers

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
ENV JDK_JAVA_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=60"
COPY --from=build /build/layers/dependencies/ ./
COPY --from=build /build/layers/spring-boot-loader/ ./
COPY --from=build /build/layers/snapshot-dependencies/ ./
COPY --from=build /build/layers/application/ ./

# Starts the application once without a database and keeps the loaded classes in a file.
# Every later start is a third faster with it and needs less memory.
RUN java -XX:AOTCacheOutput=cashtrack.aot -Xlog:aot*=error -Dspring.context.exit=onRefresh \
  -Dspring.flyway.enabled=false -Dlogging.level.root=error -jar cashtrack.jar

USER nobody
EXPOSE 8080
# Small servers may still need a few minutes
HEALTHCHECK --interval=15s --timeout=5s --start-period=5m --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/api/actuator/health
ENTRYPOINT ["java", "-XX:AOTCache=cashtrack.aot", "-jar", "cashtrack.jar"]
