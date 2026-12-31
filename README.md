<div align="center">

<img src="apps/web/public/favicon.svg" width="84" alt="CuadraCrew" />

# CuadraCrew

**[Aplicación web en producción (beta) — cuadracrew.vercel.app](https://cuadracrew.vercel.app/)**

**Gestión de gastos compartidos**

*Buenos amigos. Cuentas justas.*

**🇨🇴 Español** · [🇬🇧 English](README.en.md)

[Probar la demo](https://cuadracrew.vercel.app/) · [Términos y privacidad](https://cuadracrew.vercel.app/legal.html) · [Roadmap](docs/ROADMAP.md) · [Contexto técnico](docs/CONTEXT.md)

**Mi Engineering Lab — desarrollado por [Sara Camacho](https://github.com/SaraCA77)**

</div>

## Qué es CuadraCrew

CuadraCrew organiza gastos compartidos entre amigos, parejas, familias, compañeros de hogar y viajeros. Permite saber quién pagó, cuánto corresponde a cada persona y cómo cuadrar las cuentas. El nombre combina *cuadrar cuentas* y *crew* (grupo). Es un proyecto de portafolio en beta, con interfaz ES/EN, temas claro/oscuro y diseño adaptable a dispositivos móviles.

No es un banco ni una billetera: no conecta cuentas bancarias, mueve dinero, procesa pagos, reserva alojamientos ni verifica transferencias externas.

## Funcionalidades disponibles

| Área | Funcionalidades |
|---|---|
| Acceso y perfil | Registro con correo y contraseña, Google, consentimiento legal versionado, perfil, fecha de creación, cambio de contraseña local y eliminación de cuenta. |
| Grupos | Viajes, hogar, pareja, amigos u otros; invitaciones temporales, roles propietario e integrante, estado de ciclo de vida y saldo independientes. |
| Directorio | Orden reciente, búsqueda, filtros de estado, hasta tres grupos fijados, paginación (3 no fijados en escritorio ancho, 2 en pantallas menores), lista plegable. |
| Gastos | Pagador, importe, fecha, categoría y participantes; reparto igual por persona, igual por equipo, exacto o por proporciones. |
| Equipos de pago | Parejas, familias u otros equipos de 2 o más integrantes, un responsable de transferir y recibir por equipo; saldos consolidados sin perder el reparto individual. |
| Liquidaciones | Transferencias netas sugeridas, pagos parciales registrados por el usuario, historial, resumen copiable y recálculo de saldos. |
| Gestión de registros | Edición de gastos, selección múltiple y eliminación de gastos/liquidaciones con confirmación dentro de la app; cierre, reapertura y eliminación de grupos por su propietario. |
| Viajes | Planificación o cuentas rápidas, destino, fechas, alojamiento, presupuesto, propuestas comparables, checklist y recordatorios. |
| Otros tipos de cuenta | Planes de pagos únicos, mensuales y créditos compartidos, cuotas, pagos y abonos a capital registrados manualmente. |
| Mis gastos | Reporte mensual individual por moneda, filtros de cuenta/persona, mes y año; anticipos, reembolsos, pagos, saldos al cierre, historial de seis meses y tips. |
| Demo | Sin cuenta, nombres y datos ficticios; cambios temporales sin persistencia. |

## Cómo funciona

1. Crea un grupo y agrega participantes (alias).
2. Opcionalmente, configura equipos de pago en **Participantes**, selecciona integrantes y designa un responsable.
3. Registra gastos con pagador, importe y método de reparto.
4. Consulta balances y transferencias sugeridas; registra los pagos que realmente ocurrieron.
5. Cierra el grupo cuando esté cuadrado, o confirma explícitamente el cierre con saldos pendientes. Puedes reabrirlo.

### Reparto y balances

Cada grupo utiliza una moneda (COP, USD, EUR, MXN, CLP, PEN o BRL). Los importes son enteros en unidades menores; COP y CLP usan unidades enteras, las demás admiten centavos. El reparto conserva exactamente el total, con redondeo determinista. Las monedas no se convierten ni se mezclan.

Ejemplo: Elena y Mateo forman un equipo; Lucía participa individualmente. Para un gasto de 90.000 COP, el reparto igual por **persona** asigna 30.000 a cada integrante (60.000 al equipo). Por **equipo** se asignan 45.000 al equipo y 45.000 a Lucía; la parte del equipo se divide entre sus integrantes seleccionados.

Saldo individual = gastos pagados − parte propia + liquidaciones enviadas − liquidaciones recibidas. Las sugerencias consolidan saldos de equipos y reducen transferencias innecesarias, sin garantizar el mínimo global. El propietario configura los equipos antes de registrar pagos conjuntos; no se modifican mientras existan esas liquidaciones. Cada integrante pertenece como máximo a un equipo. Los reportes conservan los movimientos individuales y pueden reflejar saldos internos del equipo.

Eliminar una liquidación no revierte una transferencia bancaria. Al borrar gastos, es posible seleccionar liquidaciones a eliminar explícitamente; no se supone que una liquidación corresponde a una factura específica.

### Planificación y propuestas

- Estado del viaje por fechas (planificación, activo, finalizado) y estado financiero independiente (pendiente, al día, sin gastos).
- Presupuesto, propuestas elegidas y gastos reales se muestran por separado. Las estimaciones no crean gastos ni pagos automáticamente.
- Comparación por costo total informado, traslados y costo por persona. Distancia, ubicación y reseñas son datos informados o sugeridos, no una verificación de seguridad o disponibilidad.
- Planes de cuotas de hogar, pareja y amigos; los abonos a capital no recalculan intereses bancarios ni ejecutan pagos.
- Recordatorios dentro de la app según fechas, vencimientos y saldos; no se envían emails programados ni push.

### Importación y alojamiento

- Enlaces públicos compatibles de Airbnb y Booking: proveedor, fechas, huéspedes y nombre sugerido desde la URL. No se consultan reservas privadas ni precios en vivo.
- Código oficial de inserción Airbnb autorizado por el anfitrión: admite dominios colombiano e internacional, valida el identificador coincidente, sugiere datos visibles y carga una vista aislada bajo demanda. No se ejecuta el HTML pegado.
- OCR local Tesseract ES/EN o texto pegado: sugiere totales explícitos en la moneda del grupo y detalles revisables; no guarda capturas originales. Miniaturas autorizadas de hasta cinco por grupo (9.000 caracteres cada una).
- Precio desconocido se guarda como pendiente y queda excluido de ranking y estimaciones. No hay scraping, APIs de precios ni búsqueda genérica de fotos. El usuario confirma los resultados.

## Arquitectura

```mermaid
flowchart LR
    U[Usuario web / móvil] --> W[React + Vite · Vercel]
    W --> A[NestJS REST API · Vercel Functions]
    A --> P[(PostgreSQL · Neon)]
    W --> G[Google Identity Services]
    G --> A
    W --> O[Tesseract OCR · navegador]
```

| Componente | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite, Lucide, CSS |
| Backend | NestJS 11, TypeScript, Express, JWT, Zod, Helmet, throttling |
| Persistencia | PostgreSQL, Prisma ORM 6, migraciones SQL |
| Identidad | Google Identity Services y contraseña local con scrypt |
| OCR | Tesseract.js 6, modelos español/inglés servidos desde la web |
| Infraestructura | Vercel (web y API serverless en proyectos separados), Neon (PostgreSQL); API compatible con Railway |
| Calidad | Node test runner, TypeScript, Vite y GitHub Actions |

### Estructura del monorepo

```text
cuadracrew/
├── apps/
│   ├── api/            # NestJS, Prisma, autenticación, grupos, Vercel handler
│   └── web/            # React, gastos, balances, planificación, OCR, perfil
│       ├── public/     # Favicon y documento legal
│       ├── src/        # Componentes y reglas de negocio
│       └── tests/      # Pruebas automatizadas
├── docs/               # Contexto y roadmap
├── .github/workflows/  # CI
├── package.json        # Workspaces y comandos
└── package-lock.json
```

## Desarrollo local

Requisitos: Node.js 22+, npm, Git y PostgreSQL de desarrollo (local o Neon separado).

```bash
git clone https://github.com/SaraCA77/cuadracrew.git
cd cuadracrew
npm ci
# Demo sin backend:
npm run dev:web
```

Para autenticación y persistencia:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
# Completa DATABASE_URL, DIRECT_URL y WEB_ORIGIN en apps/api/.env.
# Genera un JWT_SECRET único (mínimo 32 caracteres):
openssl rand -hex 32
# Guarda el secreto solo en apps/api/.env.
# En apps/web/.env: VITE_API_URL=http://localhost:3000/api
npm run build -w apps/api
npm run db:migrate
npm run dev:api
# En otra terminal:
npm run dev:web
```

- Web: http://localhost:5173
- API: http://localhost:3000/api
- Healthcheck: http://localhost:3000/api/health

La demo funciona sin API; el login local necesita PostgreSQL. Google requiere un cliente OAuth propio y un proxy same-origin para rutas de identidad. Vite por defecto no configura ese proxy; probar Google en un entorno configurado. No utilizar producción para pruebas.

## Variables de entorno

Los valores de producción se administran en los respectivos proyectos Vercel. Nunca subas archivos .env, conexiones, claves, tokens ni contraseñas a GitHub.

### Backend (Vercel API)

| Variable | Propósito | Clasificación |
|---|---|---|
| DATABASE_URL | Conexión PostgreSQL con pool | Secreto |
| DIRECT_URL | Conexión directa para migraciones | Secreto |
| JWT_SECRET | Firma JWT (mínimo 32 caracteres) | Secreto |
| WEB_ORIGIN | Orígenes autorizados por CORS; primero el canónico para Google | Configuración |
| GOOGLE_CLIENT_ID | Identificador OAuth web, opcional para habilitar Google | Público |
| PORT | Puerto de ejecución local | Configuración |

Google valida ID tokens, no usa GOOGLE_CLIENT_SECRET ni GOOGLE_REDIRECT_URI aunque figuren en el ejemplo histórico de configuración.

### Frontend (Vercel web)

| Variable | Propósito |
|---|---|
| VITE_API_URL | URL pública de API, incluyendo /api |

El cliente Google se obtiene de GET /auth/options del backend. VITE_GOOGLE_CLIENT_ID figura en el ejemplo histórico, pero no se utiliza. Toda variable VITE_ es pública.

## Autenticación, seguridad y privacidad

- Acceso local: contraseña con scrypt, JWT Bearer de 2 horas. Cambio de contraseña invalida sesiones anteriores; la expiración solicita reingreso sin repetir automáticamente acciones destructivas.
- Google Identity Services solo solicita identidad básica (openid, email, profile), nunca Gmail. Origen JavaScript autorizado: https://cuadracrew.vercel.app. Callback exacto: https://cuadracrew.vercel.app/api/auth/google/callback. Las rutas de identidad de la web deben reenviarse a la API para conservar cookies same-origin. Popup con nonce temporal; Safari con redirección, CSRF e intercambio de un solo uso.
- Las cuentas Google no se vinculan silenciosamente a una cuenta local con el mismo correo; administran su contraseña con Google.
- Consentimiento legal versionado. Las rutas de grupos requieren sesión, consentimiento y pertenencia autorizada. Códigos de invitación válidos 24 horas almacenados como digest; se invalidan al cerrar. Las revisiones evitan sobrescrituras concurrentes.
- El propietario puede cerrar/reabrir y eliminar grupos. Si existen registros, se exige confirmación adicional; la eliminación borra grupo y accesos relacionados, y limpia referencias de preferencias.
- El perfil permite eliminar la cuenta con doble confirmación, correo y contraseña actual o inicio reciente de Google. Se eliminan cuenta, grupos propios, accesos, preferencias y concesiones; pueden permanecer registros en grupos de terceros y respaldos según retención del proveedor.
- [Términos y política de privacidad](https://cuadracrew.vercel.app/legal.html). El contacto autorizado de la beta se encuentra allí.

## API principal

Prefijo /api. Las rutas privadas requieren JWT Bearer válido; los grupos exigen consentimiento vigente. Los cuerpos se validan con Zod.

| Método y ruta | Uso |
|---|---|
| GET /health | Estado del servicio |
| GET /auth/options | Disponibilidad y cliente público Google |
| POST /auth/register · /auth/login | Registro e inicio local |
| POST /auth/google/intent · /auth/google/popup | Inicio Google popup |
| POST /auth/google/callback · /auth/google/exchange | Redirección e intercambio |
| GET /auth/me · POST /auth/consent | Perfil y consentimiento |
| POST /auth/change-password · /auth/delete-account | Contraseña y baja |
| PUT /auth/preferences | Grupos fijados e identificación personal |
| GET /groups · POST /groups | Listado (hasta 100 grupos) y creación |
| PUT /groups/:id | Actualización con revisión; gastos, participantes, equipos, planes y liquidaciones |
| POST /groups/join · /groups/:id/invite | Colaboración por invitación |
| POST /groups/:id/close · /groups/:id/reopen | Cierre y reapertura |
| POST /groups/:id/delete | Eliminación con confirmaciones |

## Despliegue

- **Web:** [cuadracrew.vercel.app](https://cuadracrew.vercel.app/). Vercel, proyecto cuadracrew, raíz apps/web, Vite, salida dist, Node 22. Build con recursos OCR.
- **API:** [cuadracrew-api.vercel.app/api/health](https://cuadracrew-api.vercel.app/api/health). Vercel, proyecto cuadracrew-api, raíz apps/api, función api/index.js. El archivo vercel.json define el rewrite /api y build con migración Prisma y compilación. Revisar migraciones y base destino antes de publicar backend.
- **Neon:** PostgreSQL aislado de Recurivo, conexiones gestionadas como secretos del backend.
- **CI:** GitHub Actions instala dependencias, ejecuta pruebas y verifica ambos builds. Despliegues desde main. No publicar archivos generados ni secretos.

## Pruebas

```bash
npm test
npm run build
```

Las pruebas cubren repartos, redondeo, equipos de pago, balances, liquidaciones, paginación, reportes, planes de cuotas, importación de propuestas, contraseñas y eliminación. La compilación no sustituye pruebas de integración: verificar cuentas desechables, control de acceso, concurrencia, persistencia, OAuth móvil y eliminación antes de ampliar la beta. Revisar permisos, historial, configuración de hosting y dependencias; no incluir datos reales en el repositorio o la demo.

## Estado y próximos pasos

Beta. Pendientes: verificación del correo local, recuperación de contraseña y bienvenida por Brevo, votaciones, asignación de tareas, notificaciones opt-in, exportaciones, fuentes autorizadas de precios/ubicación y paginación del servidor para más de 100 grupos. No se garantiza disponibilidad de proveedores, exactitud de importaciones ni seguridad de zonas. Consulta [Roadmap](docs/ROADMAP.md).

## Autora

**Sara Camacho Albarracín** · Mi Engineering Lab

- [GitHub — SaraCA77](https://github.com/SaraCA77)
- [LinkedIn — Sara Camacho Albarracín](https://www.linkedin.com/in/sara-camacho-albarracin-b267b915a/)

© 2026 CuadraCrew · Copyright by Sara Camacho. Esta atribución no concede una licencia de uso del código.
