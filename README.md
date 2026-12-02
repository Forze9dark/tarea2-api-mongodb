# Tarea práctica 2: API con MongoDB y agregaciones

API REST para un restaurante dominicano hecha con **Node.js, Express y MongoDB (Mongoose)**. Tiene CRUD completo de clientes, platos y pedidos, tres consultas de agregación para reportes de ventas e índices justificados con `explain()`.

## Cómo ejecutarlo

Requisitos: [Node.js](https://nodejs.org) 18 o superior y MongoDB corriendo en tu PC, o una URI de MongoDB Atlas.

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run seed              # carga 6 clientes, 15 platos y 12 pedidos de ejemplo
npm start                 # http://localhost:4000
```

Si usas MongoDB Atlas, cambia `MONGODB_URI` en `.env` por tu cadena de conexión `mongodb+srv://...`.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/clientes` | Listar clientes (`?ciudad=Santiago`) |
| GET | `/api/clientes/:id` | Obtener un cliente |
| POST | `/api/clientes` | Crear: `{ "nombre", "email", "telefono", "ciudad" }` |
| PUT | `/api/clientes/:id` | Actualizar |
| DELETE | `/api/clientes/:id` | Eliminar |
| GET | `/api/platos` | Listar platos ordenados por precio (`?categoria=principal`) |
| GET | `/api/platos/:id` | Obtener un plato |
| POST | `/api/platos` | Crear: `{ "nombre", "categoria", "precio", "disponible" }` |
| PUT | `/api/platos/:id` | Actualizar |
| DELETE | `/api/platos/:id` | Eliminar |
| GET | `/api/pedidos` | Listar pedidos (`?estado=entregado&cliente=<id>`) |
| GET | `/api/pedidos/:id` | Obtener un pedido |
| POST | `/api/pedidos` | Crear: `{ "cliente": "<id>", "items": [{ "plato": "<id>", "cantidad": 2 }] }`. El total lo calcula la API |
| PUT | `/api/pedidos/:id` | Cambiar estado (`{ "estado": "entregado" }`) o items |
| DELETE | `/api/pedidos/:id` | Eliminar |

## Agregaciones

| Ruta | Qué responde | Etapas |
|---|---|---|
| `GET /api/reportes/platos-mas-vendidos` | Los 5 platos con más unidades vendidas y sus ingresos | `$match`, `$unwind`, `$group`, `$sort`, `$limit`, `$project` |
| `GET /api/reportes/ventas-por-categoria` | Unidades e ingresos por categoría (entrada, principal, postre, bebida) | `$match`, `$unwind`, `$lookup`, `$group`, `$sort` |
| `GET /api/reportes/mejores-clientes` | Los 5 clientes que más gastaron, con su ticket promedio | `$match`, `$group`, `$sort`, `$lookup`, `$project` |

Solo se cuentan los pedidos con estado `entregado`.

## Índices

| Colección | Índice | Por qué |
|---|---|---|
| platos | `{ categoria: 1, precio: 1 }` | La consulta más usada del menú es "platos de una categoría ordenados por precio" (`GET /api/platos?categoria=principal`). Con este índice MongoDB va directo a esa categoría y devuelve los platos ya ordenados, sin recorrer ni ordenar toda la colección. |
| pedidos | `{ estado: 1, createdAt: -1 }` | Los reportes y el listado filtran por `estado` y ordenan por fecha, del más reciente al más antiguo. |
| clientes | `{ email: 1 }` único | Impide registrar dos clientes con el mismo email y acelera la búsqueda por email. |

**Comprobación:** `GET /api/reportes/indice` ejecuta la consulta del menú con `explain()` dos veces, con el índice y sin él, y muestra las etapas del plan y cuántos documentos revisó MongoDB:

- Con el índice: `IXSCAN`, solo revisa los platos de esa categoría.
- Sin el índice: `COLLSCAN`, revisa toda la colección y además tiene que ordenar (`SORT`).

## Estructura

```
src/
├── db.js              # conexión a MongoDB
├── models/            # Cliente, Plato, Pedido (esquemas, validaciones e índices)
├── routes/
│   ├── crud.js        # CRUD genérico para clientes y platos
│   ├── pedidos.js     # CRUD de pedidos (calcula el total)
│   └── reportes.js    # agregaciones y explicación del índice
├── app.js             # Express, rutas y manejo de errores
├── seed.js            # datos de ejemplo
└── server.js          # punto de entrada
```
