// backend/src/controllers/usuarioController.js
// Controlador para manejo de usuarios administradores y profesionales.

import { Usuario } from "../models/usuarioModel.js";
import { encriptar, comparar } from "../utils/encriptUtil.js";

/**
 * Crear usuario (admin o profesional)
 */
export async function crearUsuario(req, res) {
  try {
    const { nombreUsuario, correo, contrasena, rol } = req.body;

    if (!nombreUsuario || !correo || !contrasena || !rol) {
      return res.status(400).json({ error: "Faltan datos obligatorios." });
    }

    const existente = await Usuario.findOne({ where: { correo } });
    if (existente) {
      return res.status(400).json({ error: "El correo ya esta registrado." });
    }

    const hash = await encriptar(contrasena);
    const foto = req.file ? req.file.filename : null;

    const nuevo = await Usuario.create({
      nombreUsuario,
      correo,
      contrasena: hash,
      rol,
      fotoUsuario: foto,
      activo: true,
    });

    // -------------------------------------------------------------------
    // Detectar si la solicitud viene desde un formulario EJS (multipart)
    // y NO desde un cliente API tipo Postman.
    // -------------------------------------------------------------------
    if (req.headers["content-type"]?.includes("multipart/form-data")) {
      return res.redirect("/admin/profesionales?ok=1");
    }

    // Respuesta JSON (solo si viene de una API)
    return res.json({
      mensaje: "Usuario creado correctamente.",
      usuario: nuevo,
    });

  } catch (error) {
    console.error("Error crear usuario:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Listar todos los usuarios
 */
export async function listarUsuarios(req, res) {
  try {
    const lista = await Usuario.findAll();
    return res.json(lista);
  } catch (error) {
    console.error("Error listar usuarios:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Login
 */
export async function loginUsuario(req, res) {
  try {
    const { correo, contrasena } = req.body;

    if (!correo || !contrasena) {
      return res.status(400).render("usuarios/login", {
        error: "Faltan datos obligatorios."
      });
    }

    const usuario = await Usuario.findOne({ where: { correo } });

    if (!usuario) {
      return res.status(404).render("usuarios/login", {
        error: "Usuario no encontrado."
      });
    }

    const valido = await comparar(contrasena, usuario.contrasena);

    if (!valido) {
      return res.status(401).render("usuarios/login", {
        error: "Credenciales incorrectas."
      });
    }

    // Guardar sesión
    req.session.usuarioId = usuario.id;
    req.session.rolUsuario = usuario.rol;
    req.session.nombreUsuario = usuario.nombreUsuario;

    // Redirección según rol
    if (usuario.rol === "admin") {
      return res.redirect("/admin/dashboard");
    }

    if (usuario.rol === "profesional") {
      return res.redirect("/profesional/dashboard");
    }

    // Caso extremo: rol desconocido
    return res.redirect("/usuario/login");

  } catch (error) {
    console.error("Error login:", error);
    return res.status(500).render("usuarios/login", {
      error: "Error del servidor."
    });
  }
}


/**
 * Logout
 */
export async function logoutUsuario(req, res) {
  req.session.destroy(() => {
    res.redirect("/usuario/login");
  });
}

/**
 * Editar usuario
 */
export async function editarUsuario(req, res) {
  try {
    const { id } = req.params;
    const { nombreUsuario, correo, activo, rol } = req.body;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    const fotoNueva = req.file ? req.file.filename : null;

    usuario.nombreUsuario = nombreUsuario || usuario.nombreUsuario;
    usuario.correo = correo || usuario.correo;
    if (rol) usuario.rol = rol;
    if (activo !== undefined) usuario.activo = activo;
    if (fotoNueva) usuario.fotoUsuario = fotoNueva;

    await usuario.save();

    return res.redirect("/admin/profesionales?edit=1");

  } catch (error) {
    console.error("Error editar usuario:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}

/**
 * Eliminar usuario
 */
export async function eliminarUsuario(req, res) {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    await usuario.destroy();

    return res.redirect("/admin/profesionales?del=1");

  } catch (error) {
    console.error("Error eliminar usuario:", error);
    return res.status(500).json({ error: "Error del servidor." });
  }
}
