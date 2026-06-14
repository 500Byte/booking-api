# API de Gestión de Reservas (Booking API)

API REST de gestión de reservas para un sistema de citas construida en **Next.js 14 (App Router)** con **better-sqlite3** y **TypeScript**. La arquitectura está desacoplada para permitir una migración transparente a WordPress (CPTs + WP REST API) sin alterar la lógica de negocio.

---

## Instalación y Ejecución

### Requisitos previos
- Node.js (v18, v20 o v22 LTS recomendados). *Nota importante: Evitar versiones inestables o muy recientes (como v26) ya que `better-sqlite3` requiere compilar binarios de C++ si no hay pre-builds disponibles para esa versión.*
- npm o yarn

### 1. Instalar dependencias
Desde la carpeta del proyecto (`booking-api`), ejecuta:
```bash
npm install
```

### 2. Poblar la Base de Datos (Seed)
El script de seed lee el archivo `data/seed.json`, normaliza los formatos de fecha, maneja inconsistencias de datos (valores por defecto, IDs duplicados) y genera el archivo `booking.db`:
```bash
npm run seed
```

### 3. Ejecutar los Tests
Para correr la suite de pruebas unitarias e integración (10 casos críticos definidos en el SDD):
```bash
npm run test
```

### 4. Iniciar en Modo Desarrollo
Para levantar el servidor de desarrollo de Next.js:
```bash
npm run dev
```
La API estará disponible en `http://localhost:3000`.

---

## Decisiones Técnicas y Arquitectura

- **Arquitectura Desacoplada**: La lógica de negocio (`domain/rules/` y `domain/booking-service.ts`) y los repositorios (`repository/`) están completamente separados del framework (Next.js API Routes). Esto garantiza que la migración a WordPress sea directa.
- **better-sqlite3**: Se optó por SQLite nativo sin ORM para mantener las consultas SQL transparentes, rápidas y fáciles de auditar.
- **Manejo de Fechas**: Las fechas se almacenan en la base de datos en formato **UTC ISO8601**. La conversión a la zona horaria local (`America/Bogota`) se realiza únicamente en las validaciones de negocio utilizando `date-fns-tz`.
- **Inyección de Dependencias en Tests**: Para los tests, se diseñó un mecanismo en `lib/db.ts` (`initDb()`) que permite inicializar una base de datos SQLite en memoria (`:memory:`), garantizando que cada test corra de forma aislada y rápida sin levantar el servidor Next.js.

---

## Supuestos de Negocio

1. **Límite de Reservas Activas**: El límite de 3 reservas activas por usuario aplica únicamente a reservas **futuras** (cuyo `starts_at` es posterior al momento de la creación). Las reservas pasadas o canceladas no restan disponibilidad al usuario.
2. **Solapamiento de Profesional**: Se asume que un profesional no puede tener dos citas activas al mismo tiempo. El solapamiento se calcula de forma estricta: `starts_at < nueva.ends_at AND ends_at > nueva.starts_at`.
3. **Cancelación de Reservas Pasadas**: Se permite cancelar una reserva que ya ocurrió, pero el reembolso resultante siempre será del 0% debido a que el tiempo restante es menor a los umbrales mínimos.
4. **Fin de la Cita**: Solo se valida que el inicio de la cita (`starts_at`) esté dentro del horario operativo (07:00 - 19:00). La cita puede finalizar después de las 19:00 si su duración lo requiere.

---

## Qué se dejó fuera y por qué

1. **Autenticación y Autorización**: No se implementó JWT ni sesiones de usuario. Los endpoints reciben el `user_id` directamente en el body o query params. Esto se dejó fuera para simplificar la prueba técnica y enfocarse en las reglas de negocio y la arquitectura de datos.
2. **Migraciones de Base de Datos**: Al usar SQLite con queries directas y un esquema simple, las tablas se crean automáticamente al inicializar la conexión (`lib/db.ts`). No se requiere un sistema complejo de migraciones como Prisma o Knex.
3. **Paginación Avanzada en Listados**: El listado de reservas devuelve todos los registros que coinciden con los filtros. Para un entorno de producción real, se debería añadir paginación (`limit` y `offset`).

---

## Nota de Migración a WordPress

La capa `domain/` y `rules/` es completamente agnóstica al framework. Si se requiere migrar este sistema a WordPress:
1. **Repositorios**: Se reemplazarían las consultas SQL directas de `repository/*.ts` por funciones nativas de WordPress como `get_posts()`, `WP_Query` o `get_post_meta()` sobre Custom Post Types (CPTs) de reservas, servicios y profesionales.
2. **Endpoints**: Los endpoints de Next.js se registrarían en WordPress utilizando `register_rest_route()` bajo el namespace `booking/v1/`.
3. **Usuarios**: Los usuarios y sus planes (`standard`/`premium`) se mapearían a los usuarios nativos de WordPress (`WP_User`) y sus metadatos (`wp_usermeta`).
4. **Lógica de Negocio**: Los archivos en `domain/` se mantendrían intactos, asegurando que las reglas de disponibilidad, solapamiento, límites y reembolsos funcionen exactamente igual.

---

## Qué haría diferente con más tiempo

1. **Autenticación real**: JWT o cookies de sesión en lugar de recibir `user_id` en el body. El endpoint de cancelación debería verificar que quien cancela es el dueño de la reserva.

2. **Validación de inputs**: Usar Zod o similar para validar el body de cada endpoint antes de llegar al dominio. Actualmente confío en que los campos lleguen con el tipo correcto.

3. **Concurrencia**: La validación de solapamiento y el límite de 3 reservas tienen una race condition si dos requests llegan simultáneamente. En producción usaría transacciones SQLite con bloqueo exclusivo, o una cola de escrituras.

4. **Paginación**: El listado de reservas devuelve todos los registros. Con volumen real necesitaría `limit` y `offset`.

5. **Logs estructurados**: Reemplazar los `console.error` de las API routes por un logger (pino, winston) con niveles y contexto.

6. **Plugin WordPress real**: La arquitectura está pensada para esta migración, pero con más tiempo lo implementaría directamente en PHP con `register_rest_route()` y CPTs, que es el stack de la vacante.

