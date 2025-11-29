// backend/src/models/usuarioModel.js

// Modelo simple de usuarios para la DB.
// Incluye admin y profesionales.

import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

export const Usuario = sequelize.define(
  "usuario",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    nombreUsuario: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    correo: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },

    contrasena: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    rol: {
      type: DataTypes.ENUM("admin", "profesional"),
      defaultValue: "profesional",
    },

    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    creado_en: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    // para almacenar fotos:
    fotoUsuario: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: "usuarios",
    timestamps: false,
  }
);
