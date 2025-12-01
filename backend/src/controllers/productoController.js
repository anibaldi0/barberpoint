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
      stock: stock === "si" ? 1 : 0,  
      imagen,
      activo: true
    });

    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos");
    }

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

    // <--- FIX para stock
    producto.stock = req.body.stock === "si" ? 1 : 0;

    if (nuevaImagen) producto.imagen = nuevaImagen;

    await producto.save();

    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos");
    }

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


/**
 * Eliminar producto (borrado fisico)
 * - Si el producto no existe se devuelve error
 * - Si viene de panel admin se redirige de nuevo al CRUD
 */
export async function eliminarProducto(req, res) {
  try {
    const { id } = req.params;

    // Buscar producto por id
    const producto = await Producto.findByPk(id);
    if (!producto) {
      // Si viene desde EJS, redirige igual al panel admin
      if (req.headers.accept?.includes("text/html")) {
        return res.redirect("/admin/productos?del=0");
      }
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    // Borrado fisico
    await producto.destroy();

    // Si la peticion viene desde el panel admin
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/admin/productos?del=1");
    }

    // API JSON
    return res.json({ mensaje: "Producto eliminado." });

  } catch (error) {
    console.error("Error eliminar producto:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

