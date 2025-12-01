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

// *** NUEVO: Ruta API general para el Totem ***
import apiRoute from "./src/routes/apiRoute.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Servir frontend del totem
app.use("/", express.static(path.join(__dirname, "frontend")));


// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use("/public", publicRoute);

// Sesiones
app.use(
  session({
    secret: "clave_secreta_tp",
    resave: false,
    saveUninitialized: true,
  })
);

// Carpeta publica de images
app.use("/uploads", express.static(path.join(__dirname, "src/uploads")));

// =======================================
// FRONTEND DEL TOTEM (carpeta ../frontend)
// =======================================
app.use("/frontend", express.static(path.join(__dirname, "../frontend")));

// Ruta amigable para abrir el totem
app.get("/totem", (req, res) => {
  res.sendFile(path.resolve(__dirname, "../frontend/totem.html"));
});

// Vistas ejs
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));


// Test DB
testConnection();

// *** NUEVO: API pUblica para Totem ***
app.use("/api", apiRoute);

// API internas
app.use("/usuario", usuarioRoute);
app.use("/api/productos", productoRoute);
app.use("/api/servicios", servicioRoute);
app.use("/api/ventas", ventaRoute);

// Panel admin
app.use("/admin", adminRoute);

// Panel profesional
app.use("/profesional", profesionalRoute);

// Totem
app.use("/totem", totemRoute);

// Ruta principal del TOTEM
app.get("/totem", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/totem.html"));
});

// Ruta inicial
app.get("/", (req, res) => {
  res.send("BarberPoint API en funcionamiento.");
});

// PDF Factura
app.use("/api/factura", facturaRoute);

// Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor iniciado en puerto " + PORT));
