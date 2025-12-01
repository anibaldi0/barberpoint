// backend/src/controllers/totemController.js

import { Atencion } from "../models/atencionModel.js";

export async function crearTicketTotem(req, res) {
    try {
        const { cliente, servicios, productos, profesional } = req.body;

        // Validaciones basicas
        if (!cliente || cliente.trim() === "") {
            return res.status(400).json({ error: "Debe ingresar un nombre." });
        }

        if (!servicios || servicios.length === 0) {
            return res.status(400).json({ error: "Debe seleccionar al menos un servicio." });
        }

        // Productos ya NO son obligatorios
        const productosSeguros = Array.isArray(productos) ? productos : [];

        // Crear ticket
        const nuevo = await Atencion.create({
            cliente,
            servicios: JSON.stringify(servicios),
            productos: JSON.stringify(productosSeguros),
            profesionalId: profesional || null,
            estado: "pendiente",
        });

        return res.status(201).json({
            mensaje: "Ticket generado correctamente.",
            ticketId: nuevo.id
        });

    } catch (error) {
        console.error("Error al crear ticket desde totem:", error);
        return res.status(500).json({ error: "Error del servidor." });
    }
}
