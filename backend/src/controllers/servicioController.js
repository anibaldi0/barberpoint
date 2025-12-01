// backend/src/controllers/servicioController.js

import { Servicio } from "../models/servicioModel.js";

/**
 * Listar servicios
 */
export async function listarServicios(req, res) {
  try {
    const servicios = await Servicio.findAll({
      order: [["id", "ASC"]],
    });

    // Si viene del panel admin, renderiza la vista EJS
    if (req.headers.accept?.includes("text/html")) {
      return res.render("admin/crudServiciosAdmin", {
        servicios,
        nombreAdmin: req.session.nombreUsuario,
      });
    }

    // Si viene por API devuelve JSON
    return res.json(servicios);

  } catch (error) {
    console.error("Error listar servicios:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Crear servicio
 */
export async function crearServicio(req, res) {
  try {
    const { categoriaServicio, nombreServicio, precioBase } = req.body;
    const imagen = req.file ? req.file.filename : null;

    await Servicio.create({
      categoriaServicio,
      nombreServicio,
      precioBase,
      imagen,
      activo: true,
    });

    // Panel admin
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/servicios");
    }

    // API
    return res.status(201).json({ mensaje: "Servicio creado." });

  } catch (error) {
    console.error("Error crear servicio:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Actualizar servicio
 */
export async function actualizarServicio(req, res) {
  try {
    const { id } = req.params;

    const servicio = await Servicio.findByPk(id);
    if (!servicio) {
      return res.status(404).json({ error: "Servicio no encontrado." });
    }

    const nuevaImagen = req.file ? req.file.filename : null;

    // Actualizar campos
    servicio.categoriaServicio = req.body.categoriaServicio || servicio.categoriaServicio;
    servicio.nombreServicio = req.body.nombreServicio || servicio.nombreServicio;
    servicio.precioBase = req.body.precioBase || servicio.precioBase;

    // Imagen
    if (nuevaImagen) servicio.imagen = nuevaImagen;

    // Estado del servicio
    if (req.body.activo !== undefined) {
      servicio.activo = req.body.activo;
    }

    await servicio.save();

    // Panel admin
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/servicios");
    }

    // API
    return res.json({ mensaje: "Servicio actualizado." });

  } catch (error) {
    console.error("Error actualizar servicio:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Activar / desactivar servicio
 */
export async function cambiarEstadoServicio(req, res) {
  try {
    const { id } = req.params;

    const servicio = await Servicio.findByPk(id);
    if (!servicio) {
      return res.status(404).json({ error: "Servicio no encontrado." });
    }

    servicio.activo = req.body.activo;
    await servicio.save();

    // Panel admin
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/servicios");
    }

    // API
    return res.json({ mensaje: "Estado actualizado." });

  } catch (error) {
    console.error("Error cambiar estado servicio:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}
