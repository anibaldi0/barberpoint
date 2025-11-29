// backend/src/models/servicioModel.js

// Modelo simple de servicios de la barberia.

import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

export const Servicio = sequelize.define(
  "servicio",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    nombreServicio: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    precioBase: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    imagen: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    creadoEn: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "servicios",
    timestamps: false,
  }
);
