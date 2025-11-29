// backend/src/controllers/publicController.js

import { Producto } from "../models/productoModel.js";
import { Servicio } from "../models/servicioModel.js";
import { Usuario } from "../models/usuarioModel.js";
import { Atencion } from "../models/atencionModel.js";

/* ============================================================
   LISTAR PRODUCTOS
   ============================================================ */
export async function listarProductosPublic(req, res) {
    try {
        const lista = await Producto.findAll({
            where: { activo: true },
            order: [["id", "ASC"]]
        });

        return res.json(lista);
    } catch (error) {
        console.error("Error listar productos:", error);
        return res.status(500).json({ error: "Error del servidor" });
    }
}

/* ============================================================
   LISTAR SERVICIOS
   ============================================================ */
export async function listarServiciosPublic(req, res) {
    try {
        const lista = await Servicio.findAll({
            where: { activo: true },
            order: [["id", "ASC"]]
        });

        return res.json(lista);
    } catch (error) {
        console.error("Error listar servicios:", error);
        return res.status(500).json({ error: "Error del servidor" });
    }
}

/* ============================================================
   LISTAR PROFESIONALES ACTIVOS
   ============================================================ */
export async function listarProfesionalesPublic(req, res) {
    try {
        const lista = await Usuario.findAll({
            where: { rol: "profesional", activo: true },
            attributes: ["id", "nombreUsuario", "fotoUsuario"]
        });

        return res.json(lista);
    } catch (error) {
        console.error("Error listar profesionales:", error);
        return res.status(500).json({ error: "Error del servidor" });
    }
}

/* ============================================================
   CREAR TICKET DESDE EL FRONTEND
   ============================================================ */
export async function crearAtencionPublic(req, res) {
    try {
        const { cliente, productos, servicios, profesionalId } = req.body;

        if (!cliente) {
            return res.status(400).json({ error: "Falta nombre del cliente" });
        }

        if (!Array.isArray(productos) || !Array.isArray(servicios)) {
            return res.status(400).json({ error: "Formato incorrecto de productos o servicios" });
        }

        const nuevo = await Atencion.create({
            cliente,
            productos: JSON.stringify(productos),
            servicios: JSON.stringify(servicios),
            profesionalId: profesionalId || null,
            estado: "pendiente"
        });

        return res.status(201).json({
            mensaje: "Ticket creado correctamente",
            ticketId: nuevo.id
        });
    } catch (error) {
        console.error("Error crear ticket publico:", error);
        return res.status(500).json({ error: "Error del servidor" });
    }
}
