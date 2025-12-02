// backend/src/routes/apiRoute.js

import express from "express";
import { Producto } from "../models/productoModel.js";
import { Servicio } from "../models/servicioModel.js";
import { Usuario } from "../models/usuarioModel.js";

const router = express.Router();

/* ============================================================
   GET /api/productos
   ============================================================ */
router.get("/productos", async (req, res) => {
  try {
    const productos = await Producto.findAll({
      where: { activo: true },
      order: [["id", "ASC"]],
    });

    return res.json(productos);

  } catch (error) {
    console.error("API productos:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
});

/* ============================================================
   GET /api/servicios
   ============================================================ */
router.get("/servicios", async (req, res) => {
  try {
    const servicios = await Servicio.findAll({
      where: { activo: true },
      order: [["id", "ASC"]],
    });

    return res.json(servicios);

  } catch (error) {
    console.error("API servicios:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
});

/* ============================================================
   endpoint GET /api/profesionales
   Solo usuarios con rol = "profesional"
   ============================================================ */
router.get("/profesionales", async (req, res) => {
  try {
    const profesionales = await Usuario.findAll({
      where: { rol: "profesional", activo: true },
      attributes: ["id", "nombreUsuario", "fotoUsuario"],
      order: [["id", "ASC"]],
    });

    return res.json(profesionales);

  } catch (error) {
    console.error("API profesionales:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
});

export default router;
