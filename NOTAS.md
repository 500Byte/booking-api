# NOTAS.md — Proceso de desarrollo y uso de IA

## Cómo usé IA en este proyecto

La IA fue parte integral del proceso desde el inicio, pero en roles distintos en cada fase.

---

## Fase 1 — Análisis y diseño

Antes de escribir una sola línea de código, leí detenidamente el enunciado, extraje las reglas de negocio y las organicé lógicamente. Utilicé Claude como herramienta de validación para estructurar mis ideas y anticipar posibles casos borde.

Lo que definí y redacté yo:
- La interpretación de las reglas de negocio y sus excepciones.
- Usar Next.js + better-sqlite3 sin ORM (queries SQL directas).
- Separar la lógica de dominio del framework desde el inicio.
- Nombrar los endpoints con la convención /api/booking/v1/... espejando WP REST API, pensando en una futura migración a WordPress.
- No construir frontend — enfocarme en la calidad del dominio y los tests.

Lo que Claude aportó:
- Refinamiento de la estructura de carpetas basada en mis decisiones.
- Sugerencias sobre el orden de implementación (tipos → DB → reglas → repos → routes → tests).
- Validación de los 10 casos de prueba críticos, partiendo de los escenarios que yo ya había identificado.

El output de esta fase fue un SDD (Software Design Document) en Markdown que redacté para que funcionara como contrato estricto para la siguiente fase.

---

## Fase 2 — Implementación (Agente de IA)

Con las reglas de negocio claras y el SDD redactado, utilicé un agente de IA (vía OpenCode) para acelerar la escritura del código. Le proporcioné el SDD con instrucciones precisas: seguir el plan exacto, respetar la arquitectura definida e implementar archivo por archivo en el orden establecido.

El agente generó la base del proyecto de forma muy eficiente. La calidad fue alta porque el prompt estaba altamente estructurado y no había ambigüedad — las decisiones arquitectónicas y de negocio ya estaban tomadas por mí.

Adicionalmente, el agente sugirió decisiones técnicas correctas que revisé y aprobé:
- Índices en la tabla bookings para optimizar queries frecuentes.
- Modo WAL en SQLite para mejorar concurrencia básica.
- Clase BookingError con statusCode HTTP para manejo semántico de errores.
- Soporte de múltiples formatos de fecha en el seed.
- tsconfig.seed.json separado para resolver la incompatibilidad de module resolution.

---

## Fase 3 — Revisión, auditoría y refinamiento

Una vez generada la base, tomé el control total del código para auditarlo y refinarlo:
- Revisé exhaustivamente la implementación de las reglas de reembolso y solapamiento para garantizar que cumplieran con mi análisis inicial.
- Verifiqué que los tests realmente cubrieran los escenarios críticos y los edge cases.
- Realicé pruebas en limpio para asegurar que el entorno de ejecución y el script de seed funcionaran sin problemas.

---

## Reflexión sobre el proceso

El valor de usar IA no estuvo en que "escribiera el código por mí" — estuvo en que me permitió dedicar el tiempo limitado de la prueba a lo que importa: entender las reglas de negocio, tomar decisiones de arquitectura y definir qué testear.

El SDD fue la clave. Un agente con un enunciado ambiguo produce código mediocre. Un agente con un plan estructurado produce código defendible. Esa es la diferencia entre usar IA como atajo y usarla como multiplicador.