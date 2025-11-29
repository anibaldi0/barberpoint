// backend/server.js

// Archivo principal del servidor Express para BarberPoint.
// Configura middlewares basicos, sesiones, vistas EJS y rutas principales.

import express from "express";
import session from "express-session";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Conexion a la DB
import { testConnection } from "./src/config/dbConfig.js";

// Rutas
import adminRoute from "./src/routes/adminRoute.js";
import usuarioRoute from "./src/routes/usuarioRoute.js";
import productoRoute from "./src/routes/productoRoute.js";
import servicioRoute from "./src/routes/servicioRoute.js";
import ventaRoute from "./src/routes/ventaRoute.js";
import facturaRoute from "./src/routes/facturaRoute.js";
import profesionalRoute from "./src/routes/profesionalRoute.js";

import publicRoute from "./src/routes/publicRoute.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

//route publica para el frontend
app.use("/public", publicRoute);

// Middleware para permitir JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Configuracion de sesiones simples
app.use(
  session({
    secret: "clave_secreta_tp",
    resave: false,
    saveUninitialized: true,
  })
);

// Carpeta publica para imagenes
app.use("/uploads", express.static(path.join(__dirname, "src/uploads")));

// Configurar vistas EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

// Probar conexion a DB
testConnection();

// Rutas backend API
app.use("/usuario", usuarioRoute);
app.use("/api/productos", productoRoute);
app.use("/api/servicios", servicioRoute);
app.use("/api/ventas", ventaRoute);

// Rutas panel admin
app.use("/admin", adminRoute);

// Ruta inicial
app.get("/", (req, res) => {
  res.send("BarberPoint API en funcionamiento.");
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor iniciado en puerto " + PORT));

// ruta para generar factura en PDF
app.use("/api/factura", facturaRoute);

// Ruta panel profesional
app.use("/profesional", profesionalRoute);