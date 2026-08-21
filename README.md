# 🚀 Plataforma E-Learning Modular & Arquitectura Hexagonal

Plataforma educativa moderna inspirada en sistemas monolíticos modulares de alto rendimiento, construida con **Astro SSR**, **React 19 Islands**, **TypeScript**, **PostgreSQL**, **Drizzle ORM**, autenticación segura mediante **JWT en cookies HttpOnly / SameSite**, módulo de personalización de marca (*White-Labeling*), y reproductor universal de video con descarga de recursos (**PDF / Word / ZIP**).

---

## 🌟 Características Principales

- **Arquitectura Hexagonal (Ports & Adapters):** Dominio desacoplado, casos de uso puros y adaptadores intercambiables.
- **Seguridad Endurecida:** Tokens JWT Access (15m) + Refresh Token (7d) con renovación silenciosa (*Silent Refresh*), HSTS, CSP estricta, protección contra IDOR y auditoría.
- **Flujo de Aprobación Manual de Pagos:** Registro de transferencias, comprobantes de pago y activación manual por administradores con disparadores de correo transaccional vía Resend.
- **Gestor y Editor Integral de Cursos:** Creación y edición dinámica de módulos, clases en video (MP4 / Vimeo / YouTube) y material descargable (PDF / Word / ZIP).
- **Personalización de Marca (White-Labeling):** Configura desde el panel de control el nombre, eslogan, colores primarios/secundarios (con variables CSS dinámicas), logo y banners.

---

## 🚂 Despliegue en Railway (Paso a Paso)

### 1. Crear el Proyecto en Railway
1. Ingresa a [railway.app](https://railway.app) y haz clic en **New Project**.
2. Selecciona **Deploy from GitHub repo** y elige tu repositorio: `yesidkiigut/plataformacursos`.

### 2. Añadir Base de Datos PostgreSQL
1. En el dashboard de Railway de tu proyecto, haz clic en **+ New** -> **Database** -> **Add PostgreSQL**.
2. Railway creará la base de datos y generará automáticamente la variable `DATABASE_URL`.

### 3. Configurar Variables de Entorno en el Servicio Web
En la pestaña **Variables** de tu servicio web en Railway, agrega:

| Variable | Valor / Descripción |
| :--- | :--- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` *(o la URL de conexión de tu Postgres en Railway)* |
| `JWT_SECRET` | *(Cadena aleatoria segura para firmar tokens de acceso)* |
| `JWT_REFRESH_SECRET` | *(Cadena aleatoria segura para firmar tokens de refresco)* |
| `APP_URL` | `https://tu-app-production.up.railway.app` *(Tu dominio público de Railway)* |
| `EMAIL_PROVIDER` | `resend` *(o déjalo vacío para usar mock)* |
| `RESEND_API_KEY` | *(Tu API Key de Resend.com)* |
| `EMAIL_FROM` | `Academia <onboarding@resend.dev>` |
| `PORT` | `3000` *(o el puerto asignado por Railway)* |
| `NODE_ENV` | `production` |

### 4. Inicializar Tablas y Datos de Prueba (Seed Inicial)
Desde la consola / terminal de Railway o conectándote con tu `DATABASE_URL`:
```bash
npm run db:sync
npm run db:seed
```

> **Credenciales de Administrador Inicial:**
> - **Email:** `admin@app.example.com`
> - **Contraseña:** `Admin@Secure2026!`

---

## 💻 Desarrollo Local

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env

# Sincronizar tablas en PostgreSQL local
npm run db:sync
npm run db:seed

# Iniciar servidor de desarrollo
npm run dev
```

---

## 🧪 Pruebas Unitarias

```bash
npm run test
```
