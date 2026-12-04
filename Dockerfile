
# ==========================================
# STAGE 1: BUILD SPRING BOOT APPLICATION
# ==========================================

FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

COPY . .

RUN chmod +x mvnw

RUN ./mvnw clean package -DskipTests


# ==========================================
# STAGE 2: RUN SPRING BOOT APPLICATION
# ==========================================

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Run the application using UTC timezone
ENTRYPOINT ["sh", "-c", "java -Duser.timezone=UTC -Dserver.port=${PORT:-8080} -jar app.jar"]
