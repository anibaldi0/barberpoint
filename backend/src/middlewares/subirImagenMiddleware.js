// backend/src/middlewares/subirImageMniddleware.js

// Middleware mejorado para subir imagenes con Multer.
// Maneja errores y permite responder distinto si la ruta es HTML o JSON.

import multer from "multer";
import path from "path";

// Extensiones permitidas
const extensionesPermitidas = ["jpg", "jpeg", "png"];

// Configuracion de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "src/uploads/");
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const nombreFinal = Date.now() + extension;
    cb(null, nombreFinal);
  }
});

// Filtro para validar extension
function filtroDeImagen(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase().replace(".", "");
  if (!extensionesPermitidas.includes(extension)) {
    return cb(new Error("Solo se permiten imagenes JPG o PNG"));
  }
  cb(null, true);
}

// Multer base
const upload = multer({
  storage,
  fileFilter: filtroDeImagen,
  limits: { fileSize: 2 * 1024 * 1024 } // maximo 2MB
}).single("imagen"); // IMPORTANTE: debe coincidir con el name del input
                     // <input type="file" name="imagen">

// Middleware final con manejo de errores
export function subirImagenMiddleware(req, res, next) {
  try {
    upload(req, res, function (err) {
      // Error propio de Multer
      if (err instanceof multer.MulterError) {
        const mensaje = "Error en la carga de la imagen: " + err.message;
        return manejarError(req, res, mensaje);
      }

      // Error manual (extension, etc.)
      if (err) {
        const mensaje = "Error al procesar la imagen: " + err.message;
        return manejarError(req, res, mensaje);
      }

      // Si no hubo archivo
      // Nota: en editar producto el archivo puede ser opcional
      if (!req.file && req.method === "POST" && req.url.includes("crear")) {
        return manejarError(req, res, "Debe seleccionar una imagen");
      }

      // Todo OK
      next();
    });
  } catch (error) {
    const mensaje = "Error inesperado al subir la imagen";
    return manejarError(req, res, mensaje);
  }
}

// Funcion auxiliar para decidir si devolver HTML o JSON
function manejarError(req, res, mensaje) {
  const aceptaJson = req.headers.accept && req.headers.accept.includes("application/json");

  if (aceptaJson) {
    return res.status(400).json({ ok: false, error: mensaje });
  }

  // Renderizamos una vista de error generica para admins
  return res.status(400).render("errores/errorImagen", { mensaje });
}
