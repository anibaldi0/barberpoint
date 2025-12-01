// backend/src/controllers/atencionController.js

import { Atencion } from "../models/atencionModel.js";
import { Producto } from "../models/productoModel.js";
import { Servicio } from "../models/servicioModel.js";
import { Venta } from "../models/ventaModel.js";
import { VentaDetalle } from "../models/ventaDetalleModel.js";

/* ============================================================
   1) CREAR ATENCION → SIEMPRE en cola global (sin profesional)
   ============================================================ */
export async function crearAtencion(req, res) {
  try {
    const { cliente, productos, servicios } = req.body;

    const nueva = await Atencion.create({
      cliente: cliente || "Cliente sin nombre",
      productos: JSON.stringify(productos || []),
      servicios: JSON.stringify(servicios || []),
      profesionalId: null,       // <<< CORREGIDO
      estado: "pendiente"
    });

    // Si viene desde el panel profesional (HTML)
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/profesional/dashboard");
    }

    return res.json({
      mensaje: "Atencion creada correctamente",
      ticket: nueva
    });

  } catch (error) {
    console.error("Error crear atencion:", error);
    return res.status(500).json({ error: "Error del servidor" });
  }
}

/* ============================================================
   2) TOMAR ATENCION → pasa a en_progreso
   ============================================================ */
export async function tomarAtencion(req, res) {
  try {
    const id = req.params.id;
    const profesionalId = req.session.usuarioId;

    const ticket = await Atencion.findByPk(id);
    if (!ticket) return res.status(404).send("Atencion no encontrada");

    ticket.estado = "en_progreso";
    ticket.profesionalId = profesionalId;
    await ticket.save();

    return res.redirect("/profesional/dashboard");

  } catch (error) {
    console.error("Error tomar atencion:", error);
    return res.status(500).send("Error del servidor");
  }
}

/* ============================================================
   3) AGREGAR ITEMS MIENTRAS ATIENDE
   ============================================================ */
export async function agregarItemsAtencion(req, res) {
  try {
    const id = req.params.id;
    const { productos, servicios } = req.body;

    const ticket = await Atencion.findByPk(id);
    if (!ticket) return res.status(404).send("Atencion no encontrada");

    const productosActuales = JSON.parse(ticket.productos || "[]");
    const serviciosActuales = JSON.parse(ticket.servicios || "[]");

    ticket.productos = JSON.stringify([
      ...productosActuales,
      ...(productos || [])
    ]);

    ticket.servicios = JSON.stringify([
      ...serviciosActuales,
      ...(servicios || [])
    ]);

    await ticket.save();

    return res.redirect("/profesional/dashboard");

  } catch (error) {
    console.error("Error agregar items:", error);
    return res.status(500).send("Error del servidor");
  }
}

/* ============================================================
   4) FINALIZAR ATENCION → crear venta + detalles
   ============================================================ */
export async function finalizarAtencion(req, res) {
  try {
    const id = req.params.id;

    const ticket = await Atencion.findByPk(id);
    if (!ticket) return res.status(404).send("Atencion no encontrada");

    /* ============================================================
       Normalizacion universal de arrays
       Acepta:
       - [1,2,3]
       - ["1","2"]
       - [{id:1}, {id:2}]
       - string JSON
       ============================================================ */
    function normalizar(valor) {
      if (!valor) return [];

      // Si viene como string JSON
      if (typeof valor === "string") {
        try { valor = JSON.parse(valor); }
        catch { return []; }
      }

      if (Array.isArray(valor)) {
        return valor
          .map(item => {
            if (typeof item === "number") return { id: item };
            if (typeof item === "string") return { id: Number(item) };
            if (typeof item === "object") return item;
            return null;
          })
          .filter(Boolean);
      }

      return [];
    }

    // Normalizamos productos y servicios
    const productos = normalizar(ticket.productos);
    const servicios = normalizar(ticket.servicios);

    let total = 0;
    const detalles = [];

    /* ============================================================
       Procesar PRODUCTOS
       ============================================================ */
    for (const prod of productos) {
      const p = await Producto.findByPk(prod.id);
      if (p) {
        const subtotal = Number(p.precio);
        total += subtotal;

        detalles.push({
          idProducto: p.id,
          idServicio: null,
          cantidad: 1,
          subtotal
        });
      }
    }

    /* ============================================================
       Procesar SERVICIOS
       ============================================================ */
    for (const serv of servicios) {
      const s = await Servicio.findByPk(serv.id);
      if (s) {
        const subtotal = Number(s.precioBase);
        total += subtotal;

        detalles.push({
          idProducto: null,
          idServicio: s.id,
          cantidad: 1,
          subtotal
        });
      }
    }

    /* ============================================================
       Crear VENTA (encabezado)
       ============================================================ */
    const venta = await Venta.create({
      idUsuario: ticket.profesionalId,
      total
    });

    /* ============================================================
       Crear DETALLES de la venta
       ============================================================ */
    for (const d of detalles) {
      await VentaDetalle.create({
        idVenta: venta.id,
        idProducto: d.idProducto,
        idServicio: d.idServicio,
        cantidad: d.cantidad,
        subtotal: d.subtotal
      });
    }

    /* ============================================================
       Cerrar la atención
       ============================================================ */
    ticket.estado = "finalizado";
    await ticket.save();

    return res.redirect("/profesional/dashboard");

  } catch (error) {
    console.error("Error finalizar atencion:", error);
    return res.status(500).send("Error del servidor");
  }
}
