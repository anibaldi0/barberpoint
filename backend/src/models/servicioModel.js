// backend/src/models/servicioModel.js

// Modelo de servicios de la barberia.
// Este modelo ahora incluye categoriaServicio y nombreServicio dependiente.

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

    // Categoria del servicio (ej: Corte de Cabello, Lavado de Cabello, Tintura)
    categoriaServicio: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    // Nombre especifico dentro de la categoria (ej: Rapado, Lavado Premium, Tintura Primeveral)
    nombreServicio: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    // Precio base del servicio
    precioBase: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    // Imagen opcional del servicio
    imagen: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    // Servicio activo o desactivado
    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    // Fecha de creacion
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
