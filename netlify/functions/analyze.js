const { VQUESTIONS, ordenarPerfiles, areaPrincipal, respuestasRepartidas, contactoValido } = require("../../preguntas.js");

// ── TEXTO PARA LA IA ──
// La página manda solo puntajes. El texto se arma acá para que nadie pueda usar la clave de IA para otra cosa.
const CONTEXTOS = {
  definiendo: "Definiendo mi camino por primera vez",
  cambio: "Buscando cambiar de trabajo o área",
  horizontes: "Buscando nuevos horizontes sin dejar lo actual",
  regreso: "Volviendo al mercado laboral"
};
// Qué tener en cuenta en cada momento, para no hablarles a todos como si buscaran su primer trabajo
const INDICACION_MOMENTO = {
  definiendo: "Está explorando: nombrá caminos para conocer y no supongas que ya trabajó.",
  cambio: "Quiere hacer otra cosa: no le hables como a alguien que recién empieza ni supongas de qué trabaja o trabajó.",
  horizontes: "Quiere sumar algo sin dejar lo que tiene: no le propongas renunciar ni empezar de cero.",
  regreso: "Quiere volver a trabajar: no le hables como a alguien que recién empieza, no supongas de qué trabajó ni comentes el tiempo que pasó."
};
const RIASEC = {
  R: { name: "Realista", desc: "Orientado/a a lo práctico, manual y concreto" },
  I: { name: "Investigador", desc: "Analítico/a, curioso/a y orientado/a al conocimiento" },
  A: { name: "Artístico", desc: "Creativo/a, expresivo/a y original" },
  S: { name: "Social", desc: "Empático/a, colaborativo/a y orientado/a a las personas" },
  E: { name: "Emprendedor", desc: "Líder, ambicioso/a y persuasivo/a" },
  C: { name: "Convencional", desc: "Organizado/a, metódico/a y estructurado/a" },
};

// La IA no recibe el nombre: sin esta indicación, supone el género
const SIN_GENERO = "No sabes el genero de la persona. No lo supongas: evita adjetivos y participios con genero referidos a ella (por ejemplo, en vez de sos creativa o sos organizado escribi tenes creatividad o te gusta el orden; en vez de vos misma escribi con vos). No uses formas con barra ni con x ni con e.";

function datosPersona(d) {
  const n = parseInt(d.edad, 10);
  const valida = n > 0 && n < 120;
  return {
    menor: valida && n < 18,
    edad: valida ? `${n} anos` : "no especificada",
    // Solo letras, números y puntuación básica, y corto: es el único texto libre que llega a la IA
    localidad: String(d.localidad || "").replace(/[^\p{L}\p{M}\p{N} .,'()-]/gu, " ").replace(/ +/g, " ").trim().slice(0, 60) || "No especificada",
    contexto: Object.hasOwn(CONTEXTOS, d.contexto) ? CONTEXTOS[d.contexto] : "No especificado"
  };
}

function promptVocacional(d) {
  // Una letra por pregunta: el perfil de la opción elegida. Los textos salen de preguntas.js
  if (typeof d.respuestas !== "string" || !/^[RIASEC]+$/.test(d.respuestas) || d.respuestas.length !== VQUESTIONS.length) return null;
  const letras = d.respuestas.split("");

  const { menor, edad, localidad, contexto } = datosPersona(d);
  const orden = ordenarPerfiles(letras);
  const area = areaPrincipal(letras).nombre;
  const [primero, segundo, tercero] = orden;
  const puntajes = orden.map(({ k, n }) => `${RIASEC[k].name}: ${n}`).join(", ");
  const elegidas = ({ k, n }) => n === 0 ? "" : `\nRespuestas que suman a ${RIASEC[k].name} (${RIASEC[k].desc}):\n` +
    letras.map((l, i) => l === k ? `- ${VQUESTIONS[i].text} ${VQUESTIONS[i].opts[VQUESTIONS[i].dims.indexOf(k)]}` : "").filter(Boolean).join("\n");
  const situacion = segundo.n === 0 ? "Todas las respuestas van al mismo perfil."
    : respuestasRepartidas(letras) ? "Las respuestas quedaron muy repartidas: decí que le interesan varias cosas y que eso le abre opciones. No digas que le falta un perfil claro."
    : primero.n === segundo.n ? "Los dos primeros perfiles empatan: tratalos con el mismo peso."
    : "";
  const instruccion = menor
    ? `La persona es adolescente: usá palabras simples. No uses las palabras reconversión, mercado laboral ni perfil profesional.`
    : Object.hasOwn(CONTEXTOS, d.contexto) ? "Tené en cuenta el momento que atraviesa." : "";
  const delMomento = Object.hasOwn(INDICACION_MOMENTO, d.contexto) ? INDICACION_MOMENTO[d.contexto] : "";
  return `Escribís la devolución de un test de intereses vocacionales (modelo de Holland) para una persona de Argentina.

PERSONA: ${edad}. Localidad: ${localidad}. Momento: ${contexto}.
PUNTAJES (sobre ${letras.length} preguntas): ${puntajes}. ${situacion}
${[primero, segundo, tercero].map(elegidas).join("\n")}

CÓMO ESCRIBIR
- Tiene que entenderlo alguien de 15 años que lee rápido y que ya no se acuerda de las preguntas.
- Español rioplatense, de vos. Oraciones de hasta 15 palabras, con una sola idea cada una. Palabras de todos los días.
- Lo de arriba son opciones que marcó en un test, no cosas que hizo ni lugares donde trabajó. No copies el texto de las opciones: contá con tus palabras qué le interesa.
  Mal: Elegiste una organización con fuerte misión social y valorás trabajos con colaboración y relaciones humanas, lo que encaja con gestionar equipos y personas.
  Bien: Te interesa ayudar a otras personas. También te gusta trabajar con gente y no en soledad.
- Cuando nombres un trabajo, decí qué se hace ahí. No uses palabras como gestionar, impacto, liderazgo, potencial, entorno, perfil, rol ni encajar.
- Todo lo que afirmes tiene que apoyarse en lo que marcó. No uses frases que le sirvan a cualquiera ni elogios.
- El test mide intereses, no capacidades: decí te interesa, preferís o te gusta. No digas lo que puede o sabe hacer, ni para qué le sirve.
- En descripcion, cada oración empieza con Te interesa, Te gusta, Te atrae, Preferís o También te. No agregues otras oraciones.
- Contá solo lo que le atrae. No digas qué le molesta, le aburre, le cuesta, le da ansiedad o le falta, aunque lo haya marcado.
- No inventes experiencia, estudios ni datos de la persona. No nombres instituciones.
- ${instruccion} ${delMomento}
- ${SIN_GENERO} En vez de no sentado escribí en movimiento; en vez de ser preciso, la precisión; en vez de trabajar solo, trabajar por tu cuenta.

Respondé SOLO con JSON puro, sin markdown. No uses comillas dobles dentro de los textos:
{"subtitulo":"una oración de hasta 12 palabras que diga qué le interesa","descripcion":"siempre 2 párrafos separados por \\n\\n, de 2 oraciones cada uno, de hasta 15 palabras por oración. El primero: qué le interesa, según lo que más marcó. El segundo: qué más le interesa, según lo que quedó en segundo lugar","areas":["4 trabajos conocidos que existan en Argentina, distintos de ${area}: primero 2 que se puedan hacer sin título terciario ni universitario y después 2 que suelan pedirlo. Cada uno de 1 a 4 palabras, con el nombre de la actividad y no de la persona: Carpintería y no Carpintero. A los 2 últimos agregales al final (suele pedir título), por ejemplo: Enfermería (suele pedir título). Sin otras aclaraciones"],"entornos":"una oración que empiece con Podrías estar a gusto en y nombre 3 lugares de trabajo concretos, sin adjetivos"}`;
}

function armarPedido(d) {
  if (d.herramienta === "vocacional") return { prompt: promptVocacional(d), max_tokens: 1500, vocacional: true };
  return { prompt: null };
}

const PLANILLA = "15KkYubGSsS7x2k259YWmBtVRtdgK-la8haSmqiuaJcU";

async function tokenGoogle() {
  // 1. Obtener token de acceso con JWT
  const serviceEmail = process.env.GOOGLE_SERVICE_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');

  // Crear JWT para autenticación
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: serviceEmail,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now
  };

  // Encodear JWT
  const base64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  const signingInput = `${base64url(header)}.${base64url(payload)}`;

  // Firmar con RSA-SHA256
  const crypto = require('crypto');
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(signingInput);
  const signature = sign.sign(privateKey, 'base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  const jwt = `${signingInput}.${signature}`;

  // 2. Obtener access token
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
  });

  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) {
    console.log("Error obteniendo token:", JSON.stringify(tokenData));
    throw new Error("No se pudo obtener token de Google");
  }
  return tokenData.access_token;
}

// "¿Te representa este resultado?": se anota en la fila que tiene ese código
async function guardarRepresenta(d) {
  if (!d || !/^[0-9a-f]{24}$/.test(d.id) || !["Mucho", "Más o menos", "Poco"].includes(d.respuesta)) return responder(400, { error: "Pedido inválido" });
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${PLANILLA}/values/`;
    const headers = { "Authorization": `Bearer ${await tokenGoogle()}`, "Content-Type": "application/json" };
    const leida = await fetch(`${url}W:W?majorDimension=COLUMNS`, { headers });
    const columna = await leida.json();
    if (!leida.ok) throw new Error(columna.error && columna.error.message);
    const fila = ((columna.values || [[]])[0] || []).lastIndexOf(d.id) + 1;
    if (!fila) return responder(404, { error: "No se encontró el resultado" });
    const escrita = await fetch(`${url}X${fila}?valueInputOption=RAW`, { method: "PUT", headers, body: JSON.stringify({ values: [[d.respuesta]] }) });
    if (!escrita.ok) throw new Error("Google Sheets rechazó la respuesta");
    return responder(200, { ok: true });
  } catch (err) {
    console.error("Error guardando si el resultado representa:", err.message);
    return responder(502, { error: "No se pudo guardar" });
  }
}

async function agregarFila(rango, fila) {
  const token = await tokenGoogle();
  const respuesta = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${PLANILLA}/values/${rango}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ values: [fila] })
    }
  );
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error("Google Sheets rechazó la fila: " + (datos.error && datos.error.message));
  }
}

const responder = (statusCode, cuerpo) => ({
  statusCode,
  headers: { "Access-Control-Allow-Origin": "*" },
  body: JSON.stringify(cuerpo)
});

const ahora = () => new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });

// Las versiones de prueba de Netlify (algo--sitio.netlify.app) no escriben en la planilla real
const esPrueba = (event) => ((event.headers && event.headers.host) || "").includes("--");

// Pedido de encuentro virtual: va a su propia hoja, "Encuentros"
async function guardarEncuentro(e) {
  const corto = (v) => String(v || "").replace(/\s+/g, " ").trim().slice(0, 100);
  const edad = parseInt(e.edad, 10);
  if (!corto(e.nombre) || !(edad > 0 && edad < 120) || !contactoValido(e.contacto)) return responder(400, { error: "Pedido inválido" });
  try {
    await agregarFila("Encuentros!A:J", [
      new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", hourCycle: "h23" }), // de 0 a 23, para poder ordenar los pedidos
      "pendiente",
      corto(e.nombre),
      String(edad),
      corto(e.provincia),
      corto(e.localidad),
      corto(e.contacto),
      edad < 18 ? "Persona adulta de confianza" : "La persona que hizo el test",
      corto(e.perfil),
      corto(e.consentimiento)
    ]);
    console.log("Pedido de encuentro guardado");
    return responder(200, { ok: true });
  } catch (err) {
    console.error("Error guardando el pedido de encuentro:", err.message);
    return responder(502, { error: "No se pudo guardar" });
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type"
      },
      body: ""
    };
  }

  const body = JSON.parse(event.body);
  // No registrar datos personales en los logs
  console.log("Pedido recibido:", body.analizar ? "analizar" : body.guardar ? "guardar" : body.encuentro ? "encuentro" : body.representa ? "representa" : "desconocido");

  // ── LLAMADA A LA API DE ANTHROPIC ──
  if (body.analizar) {
    const pedido = armarPedido(body.analizar);
    if (!pedido.prompt) {
      return {
        statusCode: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: "Pedido inválido" })
      };
    }
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: pedido.max_tokens,
        messages: [{ role: "user", content: pedido.prompt }]
      })
    });

    const data = await response.json();
    console.log("Respuesta API status:", response.status);

    let rawText = '';
    if (data.content && Array.isArray(data.content)) {
      rawText = data.content.map(c => c.text || '').join('');
      // "con vos misma" -> "con vos": la IA a veces supone el género igual
      rawText = rawText.replace(/\b(contigo|vos|ti) mism[oa]\b/gi, (m, p) => p.toLowerCase() === 'contigo' ? 'con vos' : p[0] === 'V' ? 'Vos' : 'vos');
      // Verbos que la IA a veces escribe mal en vez de con la forma de vos
      const deVos = { podes: 'podés', 'podás': 'puedas', prefieres: 'preferís', puedes: 'podés', tienes: 'tenés', valoras: 'valorás' };
      rawText = rawText.replace(/(^|[^\p{L}])(podes|podás|prefieres|puedes|tienes|valoras)(?!\p{L})/gu, (m, antes, verbo) => antes + deVos[verbo]);
      // El resultado cuenta solo lo que atrae: se saca la oración que diga qué le molesta o le cuesta
      if (pedido.vocacional) rawText = rawText.replace(/ ?\b(No |También )?te (molesta|aburre|cuesta|incomoda|estresa|frustra)n?\b[^."\\]*\./gi, '');
    } else if (data.error) {
      console.log("Error de API:", JSON.stringify(data.error));
      return {
        statusCode: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: data.error.message })
      };
    }

    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ content: [{ text: rawText }] })
    };
  }

  // ── GUARDAR EN GOOGLE SHEETS ──
  if (body.guardar) {
    const d = body.guardar;
    const b = d.brechas || {};

    if (esPrueba(event)) {
      console.log("Versión de prueba: no se guarda");
      return {
        statusCode: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ ok: true, prueba: true })
      };
    }

    try {
      const fecha = ahora();
      const fila = [
        d.nombre || "",
        d.email || "",
        d.edad || "",
        d.localidad || "",
        d.herramienta || "",
        d.contexto || "",
        d.perfil || "",
        fecha,
        // Columnas nuevas (I a X): siempre después de las originales, para no mover las existentes
        d.consentimiento || "",
        b.digital || "",
        b.conexion || "",
        b.distancia || "",
        b.falta || "",
        b.freno || "",
        d.puntajes || "",
        d.version || "",
        b.genero || "",
        b.busca || "",
        // S a U: preguntas sobre inteligencia artificial. L y M (distancia, falta) ya no se preguntan
        b.ia_uso || "",
        b.ia_dato || "",
        b.ia_aprender || "",
        d.provincia || "", // V
        /^[0-9a-f]{24}$/.test(d.id) ? d.id : "", // W: código al azar, para anotar después la columna X
        "" // X: ¿te representa este resultado?
      ];

      await agregarFila("A:X", fila);
      console.log("Fila guardada en Google Sheets");

      return {
        statusCode: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ ok: true })
      };

    } catch (err) {
      console.error("Error guardando en Sheets:", err.message);
      return {
        statusCode: 502,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: err.message })
      };
    }
  }

  // ── PEDIDO DE ENCUENTRO VIRTUAL ──
  if (body.encuentro) {
    if (esPrueba(event)) return responder(200, { ok: true, prueba: true });
    return guardarEncuentro(body.encuentro);
  }

  if (body.representa) {
    if (esPrueba(event)) return responder(200, { ok: true, prueba: true });
    return guardarRepresenta(body.representa);
  }

  return { statusCode: 400, body: "Bad request" };
};
