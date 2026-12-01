# SOLPERU - Sistema de Sufragio Virtual

Aplicacion web para administrar trabajadores, procesos electorales, candidatos, sufragios y resultados.

## Instalacion

1. Abre la carpeta del proyecto en VS Code.
2. Ejecuta `npm install`.
3. Copia `.env.example` como `.env` y configura tus datos de MySQL.
4. Ejecuta `database/db.sql` en MySQL Workbench.
5. Inicia el servidor con `npm run dev`.
6. Abre `http://localhost:3000`.

## Estructura

```text
src/
  app.js
  server.js
  config/
    env.js
    database.js
  controllers/
    trabajador.controller.js
    proceso.controller.js
    sufragio.controller.js
  routes/
    index.js
    trabajador.routes.js
    proceso.routes.js
    sufragio.routes.js
```

## Patron de la API

Se utiliza la misma organizacion de `api-productos`:

- Cada archivo de rutas importa `Router` y un `controller`.
- Cada modulo tiene su propio router y controlador.
- Los controladores usan `pool` para consultar MySQL.
- Las respuestas mantienen el formato `{ ok, total, data, message }` segun la operacion.

## Rutas principales

| Metodo | Ruta | Funcion |
|---|---|---|
| GET | `/api/trabajadores` | Listar trabajadores |
| GET | `/api/trabajadores/:id` | Obtener trabajador |
| GET | `/api/trabajadores/dni/:dni` | Buscar por DNI |
| POST | `/api/trabajadores` | Registrar trabajador |
| PUT | `/api/trabajadores/:id` | Actualizar trabajador |
| DELETE | `/api/trabajadores/:id` | Eliminar trabajador |
| GET | `/api/procesos` | Listar procesos con candidatos y propuestas |
| GET | `/api/procesos/:id` | Obtener un proceso |
| POST | `/api/procesos` | Crear proceso |
| POST | `/api/procesos/:id/candidatos` | Inscribir candidato y propuestas |
| PUT | `/api/procesos/:id` | Actualizar proceso |
| DELETE | `/api/procesos/:id` | Eliminar proceso |
| GET | `/api/sufragios/validar/:id_proceso/:dni` | Validar elector |
| POST | `/api/sufragios` | Registrar voto |
| GET | `/api/sufragios/resultados` | Consultar resultados |

El modulo de candidatos conserva la regla de un maximo de 5 candidatos por proceso y al menos 3 propuestas por candidato. La base de datos tambien impide que un trabajador vote dos veces en el mismo proceso.
