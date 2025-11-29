// backend/src/routes/facturaRoute.js

// Ruta simple para generar PDF de factura.

import express from "express";
import { generarFactura } from "../controllers/facturaController.js";
import { validarSesion } from "../middlewares/sesionMiddleware.js";

const router = express.Router();

// Descargar PDF de factura
router.post("/descargar", validarSesion, generarFactura);

export default router;
