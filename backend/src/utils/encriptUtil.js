// backend/src/utils/encriptUtil.js

// Utilitario para encriptar y comparar contrasenas usando bcryptjs

import bcrypt from "bcryptjs";

/**
 * Encripta una contrasena de texto plano antes de guardarla en la base de datos.
 * @param {string} textoPlano - Contrasena sin encriptar
 * @returns {Promise<string>} Hash encriptado
 */
export async function encriptar(textoPlano) {
  const salt = await bcrypt.genSalt(10); // Genera una sal para fortalecer el hash
  const hash = await bcrypt.hash(textoPlano, salt);
  return hash;
}

/**
 * Compara una contrasena ingresada con el hash guardado en la base de datos.
 * @param {string} textoPlano - Contrasena sin encriptar
 * @param {string} hashGuardado - Hash guardado en la base de datos
 * @returns {Promise<boolean>} true si coinciden, false si no
 */
export async function comparar(textoPlano, hashGuardado) {
  return bcrypt.compare(textoPlano, hashGuardado);
}
