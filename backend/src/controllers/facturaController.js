// backend/src/controllers/facturaController.js

// Generador simple de PDF para factura usando pdfkit.

import PDFDocument from "pdfkit";

export function generarFactura(req, res) {
  // Datos enviados desde el formulario o vista profesional
  const { servicio, producto, total } = req.body;

  // Obtener nombre del profesional desde la sesion
  const nombreProfesional = req.session.nombreUsuario || "Profesional";

  // Crear documento PDF
  const doc = new PDFDocument();

  // Encabezados para descargar
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=factura_barberpoint.pdf"
  );

  // Contenido de la factura
  doc.fontSize(20).text("Factura generada correctamente", { underline: true });
  doc.moveDown();

  doc.fontSize(14).text("Servicio: " + servicio);
  doc.text("Producto: " + (producto || "Ninguno"));
  doc.text("Total: $" + total);

  doc.moveDown();
  doc.text("Atendido por: " + nombreProfesional);

  // Enviar PDF
  doc.pipe(res);
  doc.end();
}
