// backend/src/controllers/productoController.js

import { Producto } from "../models/productoModel.js";

/**
 * Listar productos
 * - Si viene del panel admin: render EJS
 * - Si viene de API: JSON
 */
export async function listarProductos(req, res) {
  try {
    const productos = await Producto.findAll({
      order: [["id", "ASC"]],
    });

    // PANEL ADMIN (EJS)
    if (req.headers.accept?.includes("text/html")) {
      return res.render("admin/crudProductosAdmin", {
        productos,
        nombreAdmin: req.session.nombreUsuario
      });
    }

    // API
    return res.json(productos);

  } catch (error) {
    console.error("Error listar productos:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}


/**
 * Crear producto
 */
export async function crearProducto(req, res) {
  try {
    const { nombreProducto, categoria, precio, stock } = req.body;
    const imagen = req.file ? req.file.filename : null;

    await Producto.create({
      nombreProducto,
      categoria,
      precio,
      stock: stock || 0,
      imagen,
      activo: true
    });

    // PANEL ADMIN
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos");
    }

    // API
    return res.status(201).json({ mensaje: "Producto creado." });

  } catch (error) {
    console.error("Error crear producto:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}



/**
 * Actualizar producto
 */
export async function actualizarProducto(req, res) {
  try {
    const { id } = req.params;

    const producto = await Producto.findByPk(id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const nuevaImagen = req.file ? req.file.filename : null;

    producto.nombreProducto = req.body.nombreProducto || producto.nombreProducto;
    producto.categoria = req.body.categoria || producto.categoria;
    producto.precio = req.body.precio || producto.precio;
    producto.stock = req.body.stock ?? producto.stock;

    if (nuevaImagen) producto.imagen = nuevaImagen;

    await producto.save();

    // PANEL ADMIN
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos");
    }

    // API
    return res.json({ mensaje: "Producto actualizado." });

  } catch (error) {
    console.error("Error actualizar producto:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}



/**
 * Cambiar estado (baja lógica)
 */
export async function cambiarEstadoProducto(req, res) {
  try {
    const { id } = req.params;

    const producto = await Producto.findByPk(id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    producto.activo = req.body.activo;
    await producto.save();

    // PANEL ADMIN
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos");
    }

    // API
    return res.json({ mensaje: "Estado actualizado." });

  } catch (error) {
    console.error("Error cambiar estado:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}
