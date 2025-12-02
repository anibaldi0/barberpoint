// backend/server.js

import express from "express";
import session from "express-session";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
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
import totemRoute from "./src/routes/totemRoute.js";
import apiRoute from "./src/routes/apiRoute.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ==========================================
// CONFIGURACIONES GENERALES
// ==========================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Sesiones
app.use(
  session({
    secret: "clave_secreta_tp",
    resave: false,
    saveUninitialized: true,
  })
);

// Carpeta pública para imágenes subidas
app.use("/uploads", express.static(path.join(__dirname, "src/uploads")));

// ==========================================
// SERVIR FRONTEND DEL TOTEM
// ==========================================
app.use("/frontend", express.static(path.join(__dirname, "../frontend")));

app.get("/totem", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/totem.html"));
});

// ==========================================
// VISTAS EJS
// ==========================================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

// ==========================================
// BASE DE DATOS
// ==========================================
testConnection();

// ==========================================
// RUTAS API
// ==========================================
app.use("/api", apiRoute);
app.use("/usuario", usuarioRoute);
app.use("/api/productos", productoRoute);
app.use("/api/servicios", servicioRoute);
app.use("/api/ventas", ventaRoute);
app.use("/api/factura", facturaRoute);
app.use("/public", publicRoute);

// ==========================================
// PANELES
// ==========================================
app.use("/admin", adminRoute);
app.use("/profesional", profesionalRoute);
app.use("/totem", totemRoute);

// ==========================================
// RUTA PRINCIPAL
// ==========================================
app.get("/", (req, res) => {
  res.send("BarberPoint API en funcionamiento.");
});

// ==========================================
// SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor iniciado en puerto " + PORT));
