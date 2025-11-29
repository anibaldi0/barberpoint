// backend/src/config/dbConfig.js

// Configuracion de la conexion a MariaDB usando variables de entorno

import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config(); // Cargar variables desde .env

// Crear instancia de Sequelize
export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mariadb",
    logging: false, // Desactivar logs SQL
  }
);

// Funcion para probar la conexion a la base de datos
export async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log("Conexion a MariaDB exitosa.");
  } catch (error) {
    console.error("Error al conectar a MariaDB:", error);
  }
}
