// backend/src/routes/servicioRoute.js

// Rutas para CRUD simple de servicios.

import express from "express";

import {
  listarServicios,
  crearServicio,
  actualizarServicio,
  cambiarEstadoServicio
} from "../controllers/servicioController.js";

import { Servicio } from "../models/servicioModel.js"; // <-- AGREGADO

import { validarSesion } from "../middlewares/sesionMiddleware.js";
import { validarAccesoAdmin } from "../middlewares/authMiddleware.js";

import { subirImagenMiddleware } from "../middlewares/subirImagenMiddleware.js"; //se activa multer para que pueda subir images


const router = express.Router();


// Listar servicios
router.get("/", listarServicios);

// Crear
router.post(
  "/",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  crearServicio
);

// Actualizar
router.put(
  "/:id",
  validarSesion,
  validarAccesoAdmin,
  actualizarServicio
);

// Activar / desactivar
router.patch(
  "/estado/:id",
  validarSesion,
  validarAccesoAdmin,
  cambiarEstadoServicio
);

// Eliminar servicio
router.post(
  "/eliminar/:id",
  validarSesion,
  validarAccesoAdmin,
  async (req, res) => {
      try {
          const id = req.params.id;
          await Servicio.destroy({ where: { id } });
          return res.redirect("/admin/servicios");
      } catch (error) {
          console.error("Error al eliminar servicio:", error);
          return res.send("Error interno");
      }
  }
);

// Editar servicio desde el panel admin
router.post(
  "/editar/:id",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  async (req, res) => {
    try {
      const id = req.params.id;

      await Servicio.update(
        {
          nombreServicio: req.body.nombreServicio,
          precioBase: req.body.precioBase
        },
        { where: { id } }
      );

      return res.redirect("/admin/servicios");

    } catch (error) {
      console.error("Error al editar servicio:", error);
      return res.send("Error interno");
    }
  }
);



export default router;
