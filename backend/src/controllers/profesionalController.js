// backend/src/controllers/profesionalController.js

import { Atencion } from "../models/atencionModel.js";
import { Venta } from "../models/ventaModel.js";
import { VentaDetalle } from "../models/ventaDetalleModel.js";

/* ============================================================
   DASHBOARD PROFESIONAL
   ============================================================ */
export async function mostrarDashboardProfesional(req, res) {
    try {
        const profesionalId = req.session.usuarioId;
        const nombreProfesional = req.session.nombreUsuario;

        /* ---------- ESTADISTICAS ---------- */
        const totalFacturado =
            (await Venta.sum("total", { where: { idUsuario: profesionalId } })) || 0;

        const totalAtenciones =
            (await Venta.count({ where: { idUsuario: profesionalId } })) || 0;

        const productosUsados =
            (await VentaDetalle.sum("cantidad", {
                include: [{ model: Venta, where: { idUsuario: profesionalId } }],
            })) || 0;

        /* ---------- COLAS ---------- */
        // La cola propia incluye pendiente + en_progreso
        const colaPropia = await Atencion.findAll({
            where: { profesionalId: profesionalId, estado: ["pendiente", "en_progreso"] },
            order: [["creado_en", "ASC"]],
        });

        // Cola global solo pendiente
        const colaGlobal = await Atencion.findAll({
            where: { profesionalId: null, estado: "pendiente" },
            order: [["creado_en", "ASC"]],
        });

        const colaFinal = [...colaPropia, ...colaGlobal].sort(
            (a, b) => new Date(a.creado_en) - new Date(b.creado_en)
        );

        /* ---------- NORMALIZACION ---------- */
        function normalizarCampo(campo) {
            if (!campo) return [];
            if (Array.isArray(campo)) return campo;
            if (typeof campo === "object") return [campo];
            if (typeof campo === "string") {
                try { return JSON.parse(campo); } 
                catch { return []; }
            }
            return [];
        }

        colaFinal.forEach(t => {
            t.productos = normalizarCampo(t.productos);
            t.servicios = normalizarCampo(t.servicios);
        });

        /* ---------- TICKET ACTUAL ---------- */
        const ticketActual = colaFinal.find(t =>
            t.estado === "en_progreso" && t.profesionalId === profesionalId
        ) || null;

        /* ---------- COLA PENDIENTE ---------- */
        const colaPendiente = colaFinal.filter(t => t.estado === "pendiente");

        /* ---------- RENDER ---------- */
        return res.render("profesional/dashboardProf", {
            nombreProfesional,
            totalFacturado,
            totalAtenciones,
            productosUsados,
            ticketActual,
            colaPendiente,
            usuarioId: profesionalId
        });

    } catch (error) {
        console.error("Error mostrar dashboard profesional:", error);
        return res.send("Error interno.");
    }
}


/* ============================================================
   ESTADISTICAS PROFESIONAL
   ============================================================ */
export async function mostrarEstadisticasProfesional(req, res) {
    try {
        const profesionalId = req.session.usuarioId;

        const productosMasUsados = await VentaDetalle.findAll({
            include: [{ model: Venta, where: { idUsuario: profesionalId } }],
            limit: 5,
        });

        const serviciosMasVendidos = await VentaDetalle.findAll({
            include: [{ model: Venta, where: { idUsuario: profesionalId } }],
            limit: 5,
        });

        return res.render("profesional/estadisticasProf", {
            productosMasUsados,
            serviciosMasVendidos,
            nombreProfesional: req.session.nombreUsuario,
        });

    } catch (error) {
        console.error("Error estadisticas profesional:", error);
        return res.send("Error interno.");
    }
}


/* ============================================================
   COMPATIBILIDAD VIEJA (NO USAR)
   ============================================================ */
export async function tomarCliente(req, res) {
    return res.redirect("/profesional/dashboard");
}
