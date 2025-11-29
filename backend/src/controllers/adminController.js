// backend/src/controllers/adminController.js
// Controlador del panel admin con vistas EJS.

import { Usuario } from "../models/usuarioModel.js";
import { Producto } from "../models/productoModel.js";
import { Servicio } from "../models/servicioModel.js";
import { Venta } from "../models/ventaModel.js";
import { VentaDetalle } from "../models/ventaDetalleModel.js";

// Import Sequelize utilities
import { sequelize } from "../config/dbConfig.js";
import { Op } from "sequelize";

/**
 * Dashboard principal del admin
 */
export async function mostrarDashboardAdmin(req, res) {
    try {
        const cantidadProductos = await Producto.count();
        const cantidadServicios = await Servicio.count();
        const cantidadProfesionales = await Usuario.count({
            where: { rol: "profesional" }
        });

        res.render("admin/dashboardAdmin", {
            cantidadProductos,
            cantidadServicios,
            cantidadProfesionales,
            nombreAdmin: req.session.nombreUsuario
        });

    } catch (error) {
        console.error("Error dashboard admin:", error);
        res.send("Error interno.");
    }
}

/**
 * CRUD productos
 */
export async function mostrarCrudProductos(req, res) {
    try {
        const productos = await Producto.findAll({
            order: [["id", "ASC"]]
        });

        res.render("admin/crudProductosAdmin", {
            productos,
            nombreAdmin: req.session.nombreUsuario
        });

    } catch (error) {
        console.error("Error mostrar productos:", error);
        res.send("Error interno.");
    }
}

/**
 * CRUD profesionales
 */
export async function mostrarCrudProfesionales(req, res) {
    try {
        const profesionales = await Usuario.findAll({
            where: { rol: "profesional" },
            order: [["id", "ASC"]]
        });

        res.render("admin/crudProfAdmin", {
            profesionales,
            nombreAdmin: req.session.nombreUsuario
        });

    } catch (error) {
        console.error("Error mostrar profesionales:", error);
        res.send("Error interno.");
    }
}

/**
 * CRUD servicios
 */
export async function mostrarCrudServicios(req, res) {
    try {
        const servicios = await Servicio.findAll({
            order: [["id", "ASC"]]
        });

        res.render("admin/crudServiciosAdmin", {
            servicios,
            nombreAdmin: req.session.nombreUsuario
        });

    } catch (error) {
        console.error("Error mostrar servicios:", error);
        res.send("Error interno.");
    }
}

/**
 * Estadísticas admin (REALES)
 */
export async function mostrarEstadisticasAdmin(req, res) {
    try {
        // ================================
        // 1) TOTAL GENERAL DE VENTAS
        // ================================
        const totalVentas = (await Venta.sum("total")) || 0;

        // ================================
        // 2) SERVICIOS MAS PEDIDOS
        // ================================
        const serviciosMasVendidosRaw = await VentaDetalle.findAll({
            attributes: [
                "idServicio",
                [sequelize.fn("SUM", sequelize.col("cantidad")), "cantidad"]
            ],
            where: { idServicio: { [Op.not]: null } },
            include: [{ model: Servicio }],
            group: ["idServicio"],
            order: [[sequelize.literal("cantidad"), "DESC"]],
            limit: 5
        });

        const serviciosMasVendidos = serviciosMasVendidosRaw.map(item => ({
            nombre: item.servicio?.nombreServicio || "Servicio eliminado",
            cantidad: item.dataValues.cantidad
        }));

        // ================================
        // 3) PRODUCTOS MAS VENDIDOS
        // ================================
        const productosMasVendidosRaw = await VentaDetalle.findAll({
            attributes: [
                "idProducto",
                [sequelize.fn("SUM", sequelize.col("cantidad")), "cantidad"]
            ],
            where: { idProducto: { [Op.not]: null } },
            include: [{ model: Producto }],
            group: ["idProducto"],
            order: [[sequelize.literal("cantidad"), "DESC"]],
            limit: 5
        });

        const productosMasVendidos = productosMasVendidosRaw.map(item => ({
            nombre: item.producto?.nombreProducto || "Producto eliminado",
            cantidad: item.dataValues.cantidad
        }));

        // =========================================
        // 4) PROFESIONALES QUE MAS FACTURAN
        // =========================================
        const profMasFacturanRaw = await Venta.findAll({
            attributes: [
                "idUsuario",
                [sequelize.fn("SUM", sequelize.col("total")), "totalFacturado"]
            ],
            include: [{ model: Usuario }],
            group: ["idUsuario"],
            order: [[sequelize.literal("totalFacturado"), "DESC"]],
            limit: 5
        });

        const profMasFacturan = profMasFacturanRaw.map(item => ({
            nombre: item.usuario?.nombreUsuario || "Profesional eliminado",
            totalFacturado: item.dataValues.totalFacturado
        }));

        // =========================================
        // 5) TOTAL FACTURADO POR PROFESIONAL
        // =========================================
        const totalPorProfesionalRaw = await Venta.findAll({
            attributes: [
                "idUsuario",
                [sequelize.fn("SUM", sequelize.col("total")), "total"]
            ],
            include: [{ model: Usuario }],
            group: ["idUsuario"],
            order: [["idUsuario", "ASC"]]
        });

        const totalPorProfesional = totalPorProfesionalRaw.map(item => ({
            nombre: item.usuario?.nombreUsuario || "Profesional eliminado",
            total: item.dataValues.total
        }));

        // Renderizar vista
        res.render("admin/estadisticasAdmin", {
            totalVentas,
            serviciosMasVendidos,
            productosMasVendidos,
            profMasFacturan,
            totalPorProfesional,
            nombreAdmin: req.session.nombreUsuario
        });

    } catch (error) {
        console.error("Error estadisticas admin:", error);
        res.send("Error interno.");
    }
}

/**
 * Crear servicio desde panel admin
 */
export async function crearServicioAdmin(req, res) {
    try {
        await Servicio.create({
            nombreServicio: req.body.nombreServicio,
            precioBase: req.body.precioBase,
            activo: true
        });

        return res.redirect("/admin/servicios");

    } catch (error) {
        console.error("Error al crear servicio:", error);
        res.send("Error interno.");
    }
}
