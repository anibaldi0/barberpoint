// backend/src/models/ventaDetalleModel.js

// Modelo simple para detalle de venta.
// Permite registrar productos y servicios vendidos.


import { DataTypes } from "sequelize";
import { sequelize } from "../config/dbConfig.js";
import { Venta } from "./ventaModel.js";
import { Producto } from "./productoModel.js";
import { Servicio } from "./servicioModel.js";

export const VentaDetalle = sequelize.define(
  "venta_detalle",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    idVenta: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    idProducto: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    idServicio: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    cantidad: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },

    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    tableName: "venta_detalles",
    timestamps: false,
  }
);

// ===============================
//   RELACIONES ENTRE MODELOS
// ===============================

// Venta ↔ VentaDetalle
Venta.hasMany(VentaDetalle, { foreignKey: "idVenta" });
VentaDetalle.belongsTo(Venta, { foreignKey: "idVenta" });

// Producto ↔ VentaDetalle
Producto.hasMany(VentaDetalle, { foreignKey: "idProducto" });
VentaDetalle.belongsTo(Producto, { foreignKey: "idProducto" });

// Servicio ↔ VentaDetalle
Servicio.hasMany(VentaDetalle, { foreignKey: "idServicio" });
VentaDetalle.belongsTo(Servicio, { foreignKey: "idServicio" });
