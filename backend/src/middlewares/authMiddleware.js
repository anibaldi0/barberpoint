// backend/src/middlewares/authMiddleware.js

// Validar que el usuario logueado sea admin
export function validarAccesoAdmin(req, res, next) {
  if (req.session.rolUsuario !== "admin") {
    return res.redirect("/usuario/login");
  }
  next();
}

// Validar que el usuario logueado sea profesional
export function validarAccesoProfesional(req, res, next) {
  if (req.session.rolUsuario !== "profesional") {
    return res.redirect("/usuario/login");
  }
  next();
}
