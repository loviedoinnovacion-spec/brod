// Firma los textos que escribe la IA, para que el correo de BrOD no pueda llevar un texto escrito por otra persona.
const crypto = require("crypto");

const VALIDEZ = 24 * 60 * 60 * 1000;
const calcular = (texto, vence) => crypto.createHmac("sha256", process.env.BREVO_API_KEY).update(`${vence}\n${texto}`).digest("hex");

// Sin la clave de Brevo no hay correo, así que tampoco hay firma
function firmar(texto) {
  if (!process.env.BREVO_API_KEY) return undefined;
  const vence = Date.now() + VALIDEZ;
  return { texto, vence, firma: calcular(texto, vence) };
}

function firmaValida(ia) {
  if (!ia || typeof ia.texto !== "string" || !Number.isInteger(ia.vence) || !/^[0-9a-f]{64}$/.test(ia.firma)) return false;
  return ia.vence > Date.now() && crypto.timingSafeEqual(Buffer.from(ia.firma), Buffer.from(calcular(ia.texto, ia.vence)));
}

module.exports = { firmar, firmaValida };
