// backend/src/models/ventaModel.js

// Modelo simple de ventas.
// Cada venta pertenece a un usuario (profesional).

import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";
import { Usuario } from "./usuarioModel.js";

export const Venta = sequelize.define(
  "venta",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    idUsuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    fecha: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "ventas",
    timestamps: false,
  }
);

// Relacion simple
Venta.belongsTo(Usuario, { foreignKey: "idUsuario" });
