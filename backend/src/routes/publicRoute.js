// backend/src/routes/publicRoute.js

import express from "express";

import {
    listarProductosPublic,
    listarServiciosPublic,
    listarProfesionalesPublic,
    crearAtencionPublic
} from "../controllers/publicController.js";

const router = express.Router();

/* ============================================================
        PRODUCTOS
   ============================================================ */
router.get("/productos", listarProductosPublic);

/* ============================================================
        SERVICIOS
   ============================================================ */
router.get("/servicios", listarServiciosPublic);

/* ============================================================
        PROFESIONALES ACTIVOS
   ============================================================ */
router.get("/profesionales", listarProfesionalesPublic);

/* ============================================================
   CREAR TICKET / ATENCION
   ============================================================ */
router.post("/ticket", crearAtencionPublic);

export default router;
