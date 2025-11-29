// backend/src/routes/usuarioRoute.js
// Rutas para CRUD de usuarios administradores y profesionales.
// Maneja login, logout y creación de profesionales (panel admin).

import express from "express";

import {
  listarUsuarios,
  crearUsuario,
  editarUsuario,
  eliminarUsuario,
  loginUsuario,
  logoutUsuario
} from "../controllers/usuarioController.js";

import { validarSesion } from "../middlewares/sesionMiddleware.js";
import { validarAccesoAdmin } from "../middlewares/authMiddleware.js";

import { subirImagenMiddleware } from "../middlewares/subirImagenMiddleware.js";

const router = express.Router();

// -----------------------------------------------------------
// LOGIN y LOGOUT
// -----------------------------------------------------------

router.get("/login", (req, res) => {
  res.render("usuarios/login");
});

router.post("/login", loginUsuario);

router.get("/logout", logoutUsuario);

// -----------------------------------------------------------
// CRUD DE USUARIOS (SOLO ADMIN)
// -----------------------------------------------------------

// Listar todos los usuarios
router.get(
  "/",
  validarSesion,
  validarAccesoAdmin,
  listarUsuarios
);

// Crear usuario (ADMIN o PROFESIONAL)
router.post(
  "/crear",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  crearUsuario
);

// Editar usuario
router.post(
  "/editar/:id",
  validarSesion,
  validarAccesoAdmin,
  subirImagenMiddleware,
  editarUsuario
);

// Eliminar usuario
router.post(
  "/eliminar/:id",
  validarSesion,
  validarAccesoAdmin,
  eliminarUsuario
);

export default router;
