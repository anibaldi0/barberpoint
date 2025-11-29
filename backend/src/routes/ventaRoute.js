// backend/src/routes/ventaRoute.js

// Rutas simples para registrar y listar ventas.
// En un TP este nivel es suficiente.

import express from "express";

import {
  registrarVenta,
  listarVentas
} from "../controllers/ventaController.js";

const router = express.Router();

// Registrar venta
router.post("/", registrarVenta);

// Listar ventas
router.get("/", listarVentas);

export default router;
