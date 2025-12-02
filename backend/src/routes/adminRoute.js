// backend/src/routes/adminRoute.js

// Rutas del panel admin con vistas .ejs
// Estas rutas requieren rol "admin".

import express from "express";

import {
  mostrarDashboardAdmin,
  mostrarCrudProductos,
  mostrarCrudProfesionales,
  mostrarCrudServicios,
  mostrarEstadisticasAdmin,
  crearServicioAdmin
} from "../controllers/adminController.js";

import { validarSesion } from "../middlewares/sesionMiddleware.js";
import { validarAccesoAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ===============================
// endpoint get REDIRECCIONAR /admin → dashboard
// ===============================
router.get("/", (req, res) => {
  return res.redirect("/admin/dashboard");
});

// ===============================
// ebdpoint get DASHBOARD ADMIN
// ===============================
router.get(
  "/dashboard",
  validarSesion,
  validarAccesoAdmin,
  mostrarDashboardAdmin
);

// ===============================
// CRUD PRODUCTOS
// ===============================
router.get(
  "/productos",
  validarSesion,
  validarAccesoAdmin,
  mostrarCrudProductos
);

// ===============================
// CRUD PROFESIONALES
// ===============================
router.get(
  "/profesionales",
  validarSesion,
  validarAccesoAdmin,
  mostrarCrudProfesionales
);

// ===============================
// endpoint post CRUD SERVICIOS (LISTAR)
// ===============================
router.get(
  "/servicios",
  validarSesion,
  validarAccesoAdmin,
  mostrarCrudServicios
);

// ===============================
// CREAR SERVICIO (POST)
// ===============================
router.post(
  "/servicios/crear",
  validarSesion,
  validarAccesoAdmin,
  crearServicioAdmin
);

// ===============================
// ESTADISTICAS
// ===============================
router.get(
  "/estadisticas",
  validarSesion,
  validarAccesoAdmin,
  mostrarEstadisticasAdmin
);

export default router;
