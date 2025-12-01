// backend/src/routes/productoRoute.js

// Rutas para CRUD de productos en el panel admin.
// Se usa el middleware subirImagenMiddleware para manejo de errores en la carga de imagenes.

import express from "express";
import {
  listarProductos,
  crearProducto,
  actualizarProducto,
  cambiarEstadoProducto,
  eliminarProducto 
} from "../controllers/productoController.js";


import { validarSesion } from "../middlewares/sesionMiddleware.js";
import { validarAccesoAdmin } from "../middlewares/authMiddleware.js";

import { subirImagenMiddleware } from "../middlewares/subirImagenMiddleware.js";

const router = express.Router();

// Mostrar dashboard de productos
router.get(
  "/",
  validarSesion,
  validarAccesoAdmin,
  listarProductos
);

// Crear producto (vista admin)
router.post(
  "/crear",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  crearProducto
);

// Editar producto (vista admin)
// El archivo de imagen es opcional en editar
router.post(
  "/editar/:id",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  actualizarProducto 
);


// Activar o desactivar producto (baja logica)
router.post(
  "/estado/:id",
  validarSesion,
  validarAccesoAdmin,
  cambiarEstadoProducto
);

// Eliminar producto (borrado fisico)
router.post(
  "/eliminar/:id",
  validarSesion,
  validarAccesoAdmin,
  eliminarProducto
);

export default router;
