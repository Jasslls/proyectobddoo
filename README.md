# 🐾 PawSocial — Red Social para Mascotas

> Proyecto universitario: MVP de red social para mascotas construido con Node.js + Express + MongoDB + React.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Backend** | Node.js · Express.js · ES Modules |
| **Base de Datos** | MongoDB · Mongoose ODM |
| **Autenticación** | JWT · bcryptjs |
| **Frontend** | React 18 · Vite · React Router v6 |
| **Estilos** | Vanilla CSS (Design System propio) |

---

## Requisitos Previos

- [Node.js LTS](https://nodejs.org) (v20+)
- [MongoDB Community Server 7.x](https://www.mongodb.com/try/download/community)
- MongoDB debe estar corriendo en `localhost:27017`

---

## Estructura del Proyecto

```
proyecto/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, env vars
│   │   ├── controllers/     # Lógica de negocio por entidad
│   │   ├── middleware/      # Auth JWT, Error handler
│   │   ├── models/          # Mongoose schemas
│   │   └── routes/          # Endpoints REST
│   ├── .env                 # Variables de entorno (ya creado)
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/      # Componentes reutilizables
    │   ├── context/         # AuthContext (estado global)
    │   ├── pages/           # Páginas de la app
    │   ├── services/        # Capa de API (axios)
    │   └── styles/          # Design system CSS
    └── package.json
```

---

## Instalación y Ejecución

### 1. Backend
```powershell
cd backend
npm install
npm run dev
```
El API estará disponible en `http://localhost:5000/api`

### 2. Frontend (en otra terminal)
```powershell
cd frontend
npm install
npm run dev
```
La app estará en `http://localhost:5173`

---

## API Endpoints

### Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/me` | Perfil autenticado |

### Mascotas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/pets` | Mascotas del usuario |
| POST | `/api/pets` | Crear mascota |
| PUT | `/api/pets/:id` | Actualizar mascota |
| DELETE | `/api/pets/:id` | Eliminar mascota |

### Posts
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/posts` | Feed global (paginado) |
| POST | `/api/posts` | Crear post |
| DELETE | `/api/posts/:id` | Eliminar post |
| POST | `/api/posts/:id/like` | Toggle like |

### Usuarios
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/users/:id` | Perfil público |
| PUT | `/api/users/profile` | Actualizar perfil |

---

## Principios Aplicados

- **SOLID**: Cada archivo tiene una sola responsabilidad. Los controladores no conocen los modelos directamente, los servicios/rutas no contienen lógica de negocio.
- **Separación de capas**: `models/` → datos, `controllers/` → lógica, `routes/` → HTTP, `middleware/` → cross-cutting concerns.
- **OOP con Mongoose**: Métodos de instancia (`comparePassword`, `isLikedBy`), virtuals y statics en los modelos.
- **Persistencia orientada a documentos**: Cada colección mapea 1:1 con una entidad del dominio (User, Pet, Post).

---

## Variables de Entorno (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pawsocial
JWT_SECRET=pawsocial_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
