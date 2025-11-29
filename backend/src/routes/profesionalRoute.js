// backend/src/routes/profesionalRoute.js
// Panel del profesional - manejo de atenciones reales

import express from "express";
import { validarSesion } from "../middlewares/sesionMiddleware.js";
import { validarAccesoProfesional } from "../middlewares/authMiddleware.js";

import {
    mostrarDashboardProfesional,
    // mostrarRegistrarAtencion,
    mostrarEstadisticasProfesional
} from "../controllers/profesionalController.js";

import {
    crearAtencion,
    tomarAtencion,
    agregarItemsAtencion,
    finalizarAtencion
} from "../controllers/atencionController.js";

const router = express.Router();

/* ============================================================
   DASHBOARD PROFESIONAL
   ============================================================ */
router.get(
    "/dashboard",
    validarSesion,
    validarAccesoProfesional,
    mostrarDashboardProfesional
);

/* ============================================================
   FORMULARIO DE NUEVA ATENCION (comentada porque si mas adelante se quiera registrar nuevas ventas se activa)
   ============================================================ */
// router.get(
//     "/registrar",
//     validarSesion,
//     validarAccesoProfesional,
//     mostrarRegistrarAtencion
// );

/* ============================================================
   CREAR ATENCION (pendiente)
   ============================================================ */
router.post(
    "/atencion/nueva",
    validarSesion,
    validarAccesoProfesional,
    // crearAtencion
);

/* ============================================================
   TOMAR ATENCION
   ============================================================ */
router.post(
    "/atencion/tomar/:id",
    validarSesion,
    validarAccesoProfesional,
    tomarAtencion
);

/* ============================================================
   AGREGAR ITEMS (productos o servicios)
   ============================================================ */
router.post(
    "/atencion/agregar/:id",
    validarSesion,
    validarAccesoProfesional,
    agregarItemsAtencion
);

/* ============================================================
   FINALIZAR ATENCION → CREA VENTA + DETALLES
   ============================================================ */
router.post(
    "/atencion/finalizar/:id",
    validarSesion,
    validarAccesoProfesional,
    finalizarAtencion
);

/* ============================================================
   ESTADISTICAS DEL PROFESIONAL
   ============================================================ */
router.get(
    "/estadisticas",
    validarSesion,
    validarAccesoProfesional,
    mostrarEstadisticasProfesional
);

export default router;
