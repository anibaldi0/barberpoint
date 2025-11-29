// backend/src/models/atencionModel.js

import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";

export const Atencion = sequelize.define(
  "atencion",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    cliente: {
      type: DataTypes.STRING(100),
      allowNull: false
    },

    productos: {
      type: DataTypes.TEXT,
      allowNull: false
    },

    servicios: {
      type: DataTypes.TEXT,
      allowNull: false
    },

    profesionalId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },

    estado: {
      type: DataTypes.ENUM("pendiente", "en_progreso", "finalizado"),
      defaultValue: "pendiente"
    },

    creado_en: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "atenciones",
    timestamps: false
  }
);
