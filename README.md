<div align="center">
<img src="apps/web/public/favicon.svg" width="76" alt="CuadraCrew" />
<h1>CuadraCrew</h1>

**Buenos amigos. Cuentas justas.**

[Español](README.md) · [English](README.en.md)

Mi Engineering Lab · by [Sara Camacho](https://github.com/SaraCA77) · [LinkedIn](https://www.linkedin.com/in/sara-camacho-albarracin-b267b915a/)

</div>

## Qué es

CuadraCrew ayuda a cuadrar gastos de viajes, amigos, parejas y hogares: quién pagó, quién participa y cómo saldar las cuentas. No es una billetera, no procesa transferencias ni solicita datos bancarios.

## MVP

- Grupos por tipo y una moneda por grupo (COP, USD, EUR, MXN, CLP, PEN o BRL).
- Participantes con alias (una pareja puede registrarse como una única persona si comparte sus finanzas).
- Gastos con pagador, categoría, fecha y participantes seleccionados.
- Reparto en partes iguales, montos exactos o proporciones; redondeo determinista en unidades monetarias enteras.
- Balances netos y sugerencia de liquidaciones que reduce transferencias innecesarias.
- Registro y reversión de pagos ya realizados, incluidos abonos parciales.
- Edición y eliminación de gastos; búsqueda y paginación; resumen para compartir.
- Demo sin cuenta con datos ficticios y cambios temporales; ES/EN, claro/oscuro y responsive.

**Estado:** beta con demo y registro/login implementados. Google Identity Services usa el Client ID público; recuperación por Brevo, verificación integral, eliminación de cuenta y documentos legales están pendientes. No ingresar datos reales en la demo.

## Arquitectura

Monorepo npm: React + Vite + TypeScript (Vercel), NestJS + JWT + Zod + Prisma (Vercel Functions; compatible con Railway), PostgreSQL (Neon). Backend y migraciones separados. La API valida que las distribuciones sumen el total y las modificaciones use una revisión para evitar sobrescrituras simultáneas. Las invitaciones expiran en 24 horas y permiten colaborar a nivel de grupo; no vinculan automáticamente un alias con una cuenta.

## Desarrollo

Node.js 22+.
```sh
npm ci
npm run test
npm run build
npm run dev:web
```
La demo no necesita API. Para probar el backend, configurar variables en apps/api/.env a partir de .env.example, ejecutar npm run db:migrate y npm run dev:api; configurar VITE_API_URL (incluye /api) en apps/web/.env. No usar una base de datos de producción para pruebas.

## Seguridad

No incluir secretos en GitHub. Variables del backend: DATABASE_URL, DIRECT_URL, JWT_SECRET, WEB_ORIGIN, GOOGLE_CLIENT_ID (para Google). VITE_API_URL es pública. Los montos se almacenan en unidades menores y no se convierten entre monedas. No publicar la beta con cuentas reales hasta verificar privacidad, control de acceso, revocación de acceso e invitaciones y eliminación de cuenta. Google se habilita en la interfaz solo después de configurar el Client ID.

[Contexto del proyecto](docs/CONTEXT.md) · [Roadmap](docs/ROADMAP.md)

### Viajes y acceso
Los grupos de viaje admiten destino, fechas, alojamiento (Airbnb, Booking.com, hotel, hostal u otros) y notas editables. El costo se registra como un gasto independiente para evitar duplicar cobros. El acceso Google usa Google Identity Services: ventana emergente con nonce de sesión o redirección en Safari/iOS; la API verifica el ID token, sin Client Secret ni permiso de lectura de Gmail. En Google Cloud autorizar el origen https://cuadracrew.vercel.app y la URI https://cuadracrew.vercel.app/api/auth/google/callback.
