// backend/src/routes/totemRoute.js

import express from "express";
import { crearTicketTotem } from "../controllers/totemController.js";

const router = express.Router();

// Endpoint que recibe los tickets del totem
router.post("/crear-ticket", crearTicketTotem);

export default router;
