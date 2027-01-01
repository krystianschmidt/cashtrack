FROM eclipse-temurin:25-jdk-alpine@sha256:22edbb1021420ae6e248519d1af07577742314d67d4c60fcbb2e285b7e47fa78 AS build
WORKDIR /build

# Maven and the dependencies stay cached until one of these files changes
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw --batch-mode --no-transfer-progress dependency:go-offline

COPY src src
RUN ./mvnw --batch-mode --no-transfer-progress package \
  && java -Djarmode=tools -jar target/cashtrack.jar extract --layers --destination layers

FROM eclipse-temurin:25-jre-alpine@sha256:69c2a26e9894016e274c880fa542956d005b3755f84db765145185e87405bd89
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
