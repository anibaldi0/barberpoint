// backend/src/middlewares/sesionAuthMiddleware.js

// Este middleware valida que exista una sesion activa en cualquier rol.
// Si no hay sesion, se redirige al login del panel admin o al login general.

export function validarSesion(req, res, next) {
  // Si no hay sesion, redirigir al login unico
  if (!req.session.usuarioId) {
    return res.redirect("/usuario/login");
  }
  next();
}
