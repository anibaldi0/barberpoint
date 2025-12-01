// backend/src/controllers/profesionalController.js

import { Atencion } from "../models/atencionModel.js";
import { Venta } from "../models/ventaModel.js";
import { VentaDetalle } from "../models/ventaDetalleModel.js";

/* ============================================================
   DASHBOARD PROFESIONAL - Cola unificada por fecha
   ============================================================ */
export async function mostrarDashboardProfesional(req, res) {
    try {
        const profesionalId = req.session.usuarioId;
        const nombreProfesional = req.session.nombreUsuario;

        /* ---------- ESTADÍSTICAS ---------- */
        const totalFacturado =
            (await Venta.sum("total", { where: { idUsuario: profesionalId } })) || 0;

        const totalAtenciones =
            (await Venta.count({ where: { idUsuario: profesionalId } })) || 0;

        const productosUsados =
            (await VentaDetalle.sum("cantidad", {
                include: [{ model: Venta, where: { idUsuario: profesionalId } }],
            })) || 0;

        /* ---------- COLA UNIFICADA ---------- */

        // Tickets propios
        const propios = await Atencion.findAll({
            where: {
                profesionalId: profesionalId,
                estado: ["pendiente", "en_progreso"]
            }
        });

        // Tickets globales
        const globales = await Atencion.findAll({
            where: {
                profesionalId: null,
                estado: "pendiente"
            }
        });

        // Unificar y ordenar por fecha
        const cola = [...propios, ...globales].sort(
            (a, b) =>
                new Date(a.creado_en).getTime() -
                new Date(b.creado_en).getTime()
        );

        /* ---------- Normalizar JSON ---------- */
        function normalizarCampo(campo) {
            if (!campo) return [];
            if (typeof campo === "string") {
                try {
                    const arr = JSON.parse(campo);
                    return Array.isArray(arr) ? arr : [];
                } catch {
                    return [];
                }
            }
            return campo;
        }

        cola.forEach(t => {
            t.productos = normalizarCampo(t.productos);
            t.servicios = normalizarCampo(t.servicios);
        });

        /* ---------- Ticket actual ---------- */
        const ticketActual =
            cola.find(t => t.estado === "en_progreso" && t.profesionalId === profesionalId) || null;

        /* ---------- Cola pendiente ---------- */
        const colaPendiente = cola.filter(t => t.estado === "pendiente");

        /* ---------- Render ---------- */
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
