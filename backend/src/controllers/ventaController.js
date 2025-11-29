// backend/src/controllers/ventaController.js

// Controlador simple para registrar ventas hechas por un profesional.
// Este nivel es suficiente para un TP.

import { Venta } from "../models/ventaModel.js";
import { VentaDetalle } from "../models/ventaDetalleModel.js";

/**
 * Registrar venta
 */
export async function registrarVenta(req, res) {
  try {
    const { idUsuario, total, detalles } = req.body;

    if (!idUsuario || !total || !detalles) {
      return res.status(400).json({ error: "Faltan datos obligatorios." });
    }

    // Crear venta principal
    const nuevaVenta = await Venta.create({
      idUsuario,
      total,
      fecha: new Date(),
    });

    // Crear detalles de venta
    for (const item of detalles) {
      await VentaDetalle.create({
        idVenta: nuevaVenta.id,
        idProducto: item.idProducto || null,
        idServicio: item.idServicio || null,
        cantidad: item.cantidad || 1,
        subtotal: item.subtotal,
      });
    }

    return res.json({
      mensaje: "Venta registrada correctamente.",
      venta: nuevaVenta,
    });
  } catch (error) {
    console.error("Error registrar venta:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Listar ventas
 */
export async function listarVentas(req, res) {
  try {
    const ventas = await Venta.findAll({
      order: [["id", "DESC"]],
    });

    return res.json(ventas);
  } catch (error) {
    console.error("Error listar ventas:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}
