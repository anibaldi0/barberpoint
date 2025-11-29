// backend/src/models/productoModel.js

// Modelo simple de productos para la DB.
// Incluye nombre, precio, imagen y estado activo.

import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

export const Producto = sequelize.define(
  "producto",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    nombreProducto: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    categoria: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    precio: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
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
    tableName: "productos",
    timestamps: false,
  }
);
