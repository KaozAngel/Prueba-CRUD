# SterilTrack

CRUD para la gestion de ordenes de esterilizacion de instrumental hospitalario.

## Stack

- React + TypeScript + Vite
- Java 17 + Spring Boot 3
- Spring Data JPA, Bean Validation, Flyway
- PostgreSQL para despliegue y H2 en memoria para ejecucion local rapida
- Configuracion de proxy Apache y Nginx incluida en `infra/`

## Funcionalidades

- Crear, listar, editar y eliminar ordenes de esterilizacion.
- Busqueda por set instrumental, area o tecnico.
- Filtro por estado del proceso.
- Paginacion desde API.
- Validaciones de backend.
- Migraciones versionadas de base de datos.
- Datos iniciales para demo.
- Metricas rapidas de ordenes pendientes, urgentes y liberadas.

## Ejecutar en local sin Docker

Backend:

```bash
cd backend
mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`.

La base local usa H2 en archivo en `backend/data/steriltrack`. Para verla:

1. Abrir `http://localhost:8080/h2-console`
2. Usar:
   - JDBC URL: `jdbc:h2:file:./data/steriltrack`
   - User Name: `sa`
   - Password: dejar vacio
3. Ejecutar:

```sql
select * from sterilization_orders;
```

## Ejecutar con PostgreSQL

Levantar base de datos:

```bash
docker compose up -d
```

Backend:

```bash
cd backend
SPRING_PROFILES_ACTIVE=postgres mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm run dev
```

## API principal

- `GET /api/orders?term=&status=&page=0&size=8`
- `GET /api/orders/{id}`
- `POST /api/orders`
- `PUT /api/orders/{id}`
- `DELETE /api/orders/{id}`

Prueba rapida del API:

```bash
bash scripts/api-smoke-test.sh
```

Ejemplo de cuerpo:

```json
{
  "instrumentSet": "Set laparoscopico premium",
  "hospitalArea": "Quirofano central",
  "responsibleTechnician": "Andrea Salas",
  "method": "Autoclave vapor",
  "status": "RECEIVED",
  "priority": 5,
  "receivedAt": "2026-04-26T09:30:00",
  "dueAt": "2026-04-26T14:00:00",
  "observations": "Indicador biologico pendiente."
}
```

## Estados permitidos

- `RECEIVED`
- `IN_STERILIZATION`
- `QUALITY_CHECK`
- `RELEASED`
- `REJECTED`
# Prueba-CRUD
