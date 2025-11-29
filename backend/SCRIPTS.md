# Scripts del Backend BarberPoint

## `npm run reset-admin`
Recrea el administrador inicial:
- Si no existe -> lo crea
- Si existe pero esta inactivo -> lo reactiva y resetea la contrasena
- Si ya existe y esta activo -> no hace nada

## `npm run sync-db`
Sincroniza todos los modelos con la base de datos.
Util para desarrollo y pruebas.
No borra tablas, pero puede realizar ajustes segun los modelos.
