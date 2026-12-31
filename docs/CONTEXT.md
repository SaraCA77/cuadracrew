# CuadraCrew — Contexto para continuidad

Mi Engineering Lab de Sara Camacho. Repositorio SaraCA77/cuadracrew. Eslogan: Buenos amigos. Cuentas justas. Gestión de gastos compartidos, no ejecución de pagos.
Identidad gráfica: #0F172A, #15805D, #10B981, #F8FAFC; el símbolo representa dividir, cuadrar y grupo. Icono vectorial adaptado a la referencia suministrada, no archivo maestro exacto.
Arquitectura: monorepo React/Vite, NestJS/Prisma/Postgres. Infra prevista: Vercel, Railway, Neon; existe el proyecto Vercel cuadracrew y base de datos cuadracrew-db antes de esta entrega. No reutilizar credenciales o tablas de Recurivo. Español principal e inglés; temas claro/oscuro. Demo temporal independiente de autenticación.
MVP: un grupo = una moneda; participantes elegibles por gasto; reparto igual/exacto/por pesos; cantidades enteras en unidades menores, suma de asignaciones = gasto. Balances: pagado menos parte de gastos, más abonos enviados menos recibidos. Las sugerencias cuadran el saldo neto sin mover dinero. No garantizan un óptimo global de número de transferencias. Es posible representar una pareja como un único alias.
Backend: cuenta local scrypt y token JWT; acceso por propietario e invitación de código temporal con hash y expiración. Revisión de grupo para concurrencia. Validar acceso, revocación, eliminación, privacidad antes de habilitar usuarios reales. OAuth Google configurado; consentimiento versionado requerido. Brevo pendiente; no usar una clave compartida por defecto.
Antes de cada nuevo hito, verificar la rama main, probar npm test y npm run build, desplegar solo el ámbito acordado, verificar producción y actualizar README y este contexto. Nunca enviar secretos al repositorio o el chat.

## 2026-12-30 — autenticación y viajes
- Login por correo/contraseña y alta de usuarios vía API existente; Google Identity Services usa ID token validado, nonce en popup, CSRF en redirección Safari y un intercambio de un solo uso.
- Los grupos de viaje pueden almacenar destino, fechas, plataforma de alojamiento, nombre y notas, sin afectar los saldos hasta registrar un gasto.
- Railway rechazó el aprovisionamiento por límite del plan; alternativa de despliegue de API serverless en Vercel, conservando NestJS y Neon.
- Google requiere cliente OAuth independiente, variable del servidor GOOGLE_CLIENT_ID y URI autorizada del frontend /api/auth/google/callback. Solo identidad básica (openid, email, profile).

## 2026-12-30 — planificación y privacidad
Plan JSON opcional por grupo; almacena presupuesto, opciones, fecha límite y checklist. No cambiar saldos al seleccionar opciones. Reminders calculados en cliente según fecha local, tareas y transferencias netas. Comparación por costo aportado por persona, sin scraping ni proveedor de datos externos. Los integrantes con acceso comparten edición con control de revisión. LegalVersion/LegalAcceptedAt en User y guard para grupos; los usuarios anteriores aceptan el documento antes de continuar. Contactos legales de beta autorizados por Sara, dirección postal pendiente para lanzamiento. Gmail no se solicita. Pendientes: votos, asignación de tareas, notificaciones opt-in, fuentes de precios autorizadas, eliminación de cuenta y revisión legal.

## 2026-12-30 — vista previa e importación de propuestas
URL-derived metadata only, no network lookup or scraping. Local Tesseract ES/EN OCR uses build-time language assets and lazy loading. Only explicit group-currency totals are suggested, not nightly rates. Optional authorized JPEG thumbnail capped at 9,000 characters and five per group; no original image/OCR screenshot persists. Matching Airbnb host-issued embed ID is stored, arbitrary HTML is never executed; third-party view loads only on explicit action in a sandbox frame. Live prices, generic Open Graph and authorized travel APIs remain pending.

- Fix: accept matching Airbnb .com.co embed codes, preserve full string IDs, parse visible listing details and use the original public search parameters in the official preview. Proposals support nullable costs and editing; pending costs are excluded from estimates and rankings. No live price extraction.

## Estado vigente — 2026-12-31

Producción: https://cuadracrew.vercel.app/ y API https://cuadracrew-api.vercel.app/api. Tanto web como API están en Vercel, PostgreSQL en Neon; Railway es una alternativa compatible, no el backend actual. El README en español y su versión inglesa son la referencia vigente; los bloques anteriores son contexto histórico.

- Perfil y cambio de contraseña local, eliminación de cuenta y grupos (confirmaciones y limpieza de preferencias) implementados; pruebas integrales de integración pendientes.
- Equipos de pago opcionales (2+ participantes, responsable), división igual por persona o equipo, sugerencias de transferencias consolidadas; equipo fijo mientras existan liquidaciones conjuntas. Reportes individuales conservados.
- Directorio con tres fijados, 3 no fijados por página en pantalla ancha y 2 en pantallas menores, búsqueda y filtros, opción plegable. API lista hasta 100 grupos.
- Plan de pagos único, mensual o crédito para grupos no-viaje; pagos y abonos a capital informados, sin cálculos bancarios automáticos.
- Demo: Elena, Mateo, Lucía y Tomás, datos ficticios. No cambiar identidad de autora. No se persisten cambios.
- Brevo (bienvenida y recuperación), verificación de correo, notificaciones externas y precios en vivo siguen pendientes. No incluir credenciales en documentación ni cargar datos de usuarios en demo. Ver ROADMAP.md.
