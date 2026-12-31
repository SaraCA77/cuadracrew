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
- Participantes individuales o equipos de pago (parejas, familias y amigos), con un responsable por equipo. Los gastos conservan el reparto individual y las liquidaciones consolidan los saldos; el propietario configura los equipos antes de registrar pagos conjuntos.
- Gastos con pagador, categoría, fecha y participantes seleccionados.
- Reparto en partes iguales por persona o por equipo, montos exactos o proporciones; redondeo determinista en unidades monetarias enteras.
- Balances netos y sugerencia de liquidaciones que reduce transferencias innecesarias.
- Registro y reversión de pagos ya realizados, incluidos abonos parciales.
- Edición y eliminación individual o múltiple de gastos y liquidaciones; selección de todos los registros del grupo, confirmación dentro de la interfaz, búsqueda, paginación y resumen para compartir. Al borrar gastos, se pueden eliminar también liquidaciones seleccionadas de forma explícita; no se infiere una relación individual entre gasto y pago.
- Demo sin cuenta con datos ficticios y cambios temporales; ES/EN, claro/oscuro y responsive.

- Modo viaje completo o cuentas rápidas; grupos fijados (máximo tres por cuenta), directorio paginado (tres grupos no fijados por página en escritorio y dos en pantallas pequeñas), búsqueda, filtros y opción de ocultar la lista.
- Cierre de grupos con historial de solo lectura y doble confirmación si quedan saldos.
- Reporte personal mensual por moneda: parte propia, anticipos, devoluciones y saldo pendiente.
- Enlaces públicos de alojamiento con datos disponibles en la URL; no se consultan reservas privadas ni precios en tiempo real.

**Estado:** beta con demo y registro/login implementados. Google Identity Services usa el cliente web configurado; recuperación por Brevo, verificación integral están pendientes; términos y consentimiento versionado disponibles. No ingresar datos reales en la demo.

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

No incluir secretos en GitHub. Variables del backend: DATABASE_URL, DIRECT_URL, JWT_SECRET, WEB_ORIGIN, GOOGLE_CLIENT_ID para Google. VITE_API_URL es pública. Los montos se almacenan en unidades menores y no se convierten entre monedas. No publicar la beta con cuentas reales hasta verificar privacidad, control de acceso, revocación de acceso e invitaciones y eliminación de cuenta. Google se habilita cuando existe GOOGLE_CLIENT_ID y se marca el consentimiento.

[Contexto del proyecto](docs/CONTEXT.md) · [Roadmap](docs/ROADMAP.md)

### Viajes y acceso
Los grupos de viaje admiten destino, fechas, alojamiento (Airbnb, Booking.com, hotel, hostal u otros) y notas editables. El costo se registra como un gasto independiente para evitar duplicar cobros. El acceso Google usa Google Identity Services con popup y redirección en Safari y no solicita lectura de Gmail. Configurar el cliente OAuth independiente y variables de servidor antes de activar el botón.

## Planificación colaborativa y estados
- Estado del viaje calculado por fechas (planificación, activo, finalizado), independiente del saldo (pendiente, al día o sin gastos).
- Presupuesto, propuestas por categoría, comparación de precios aportados por participantes incluyendo traslados y costo por persona; proveedor detectado desde enlaces HTTPS, sin scraping, reservas ni verificación en vivo.
- Lista de pendientes, fechas límite y recordatorios dentro de la app; no se envían emails ni notificaciones push.
- [Términos y privacidad](https://cuadracrew.vercel.app/legal.html), aceptación versionada registrada en la API; identidad de autora en la interfaz y documentos legales.

### Importación de propuestas y vistas previas
Pega una URL para detectar plataforma, fechas, huéspedes y nombre sugerido desde rutas compatibles. No se consulta ni scrapea la página. Los anfitriones pueden proporcionar el código oficial de inserción de Airbnb: se admite el dominio colombiano y el internacional; solo se acepta el identificador coincidente, se sugieren los datos visibles del código (nombre, ciudad, calificación y capacidad descrita) y la vista se carga bajo demanda en un iframe aislado. No se ejecuta el HTML pegado. El OCR local (Tesseract ES/EN, modelos alojados con la web) y el texto pegado sugieren datos revisables, sin guardar las capturas ni convertir monedas. Se admite una miniatura de foto autorizada (hasta 5 por grupo), no la imagen original; el usuario debe confirmar permiso. Si no hay un total explícito en la moneda del grupo, guarda la propuesta con precio por confirmar y edítala más tarde. Los precios pendientes no participan en el comparador ni en la suma estimada. La vista oficial puede mostrar información del proveedor, pero no se extrae automáticamente el precio en vivo. Open Graph genérico y APIs de precios/fotos requieren autorización y siguen pendientes.

### Perfil y eliminación de cuenta
Acceso desde el nombre o las iniciales. La fecha de creación proviene de PostgreSQL. El usuario autenticado puede eliminar su cuenta con doble confirmación, correo y contraseña actual (o inicio reciente con Google). La operación borra la cuenta, sus grupos propios, accesos, preferencias y concesiones de login; conserva los registros de grupos de otros propietarios y las copias de seguridad según la retención del proveedor. Los tokens de una cuenta eliminada dejan de autorizar solicitudes. La eliminación en una base real debe verificarse con una cuenta desechable antes de ampliar la beta.

El perfil de las cuentas con contraseña permite cambiarla verificando la actual y confirmando la nueva (mínimo 10 caracteres). Al cambiarla se invalidan las sesiones anteriores mediante una versión derivada del hash; los usuarios de Google gestionan sus credenciales con Google. Esta actualización invalida también los tokens antiguos de cuentas con contraseña que no incluían la versión.
