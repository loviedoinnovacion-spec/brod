// ── TEXTO PARA LA IA ──
// La página manda solo puntajes. El texto se arma acá para que nadie pueda usar la clave de IA para otra cosa.
const CONTEXTOS = {
  definiendo: "Definiendo mi camino por primera vez",
  cambio: "Buscando cambiar de trabajo o área",
  horizontes: "Buscando nuevos horizontes sin dejar lo actual",
  regreso: "Volviendo al mercado laboral"
};
const RIASEC = {
  R: { name: "Realista", desc: "Orientado/a a lo práctico, manual y concreto" },
  I: { name: "Investigador", desc: "Analítico/a, curioso/a y orientado/a al conocimiento" },
  A: { name: "Artístico", desc: "Creativo/a, expresivo/a y original" },
  S: { name: "Social", desc: "Empático/a, colaborativo/a y orientado/a a las personas" },
  E: { name: "Emprendedor", desc: "Líder, ambicioso/a y persuasivo/a" },
  C: { name: "Convencional", desc: "Organizado/a, metódico/a y estructurado/a" },
};
const RIASEC_TOTAL = 24; // preguntas del test vocacional
const ENEA = [
  { name: "Perfeccionista", desc: "Sos detallista, organizado/a y tenés altos estándares de calidad.", careers: "Auditoría, Derecho, Ingeniería, Medicina, Arquitectura, Control de Calidad." },
  { name: "Ayudador", desc: "Tenés una gran capacidad empática y disfrutás cuidar a otros.", careers: "Trabajo Social, Enfermería, Psicología, Docencia, Recursos Humanos." },
  { name: "Triunfador", desc: "Sos ambicioso/a, eficiente y orientado/a a resultados.", careers: "Marketing, Administración de Empresas, Ventas, Emprendimiento, Comunicación." },
  { name: "Individualista", desc: "Tenés una sensibilidad especial y una visión única del mundo.", careers: "Artes, Diseño, Literatura, Música, Cine, Psicología, Filosofía." },
  { name: "Observador", desc: "Sos analítico/a, curioso/a y profundo/a.", careers: "Ciencias, Investigación, Programación, Filosofía, Economía, Estadística." },
  { name: "Leal", desc: "Sos comprometido/a, responsable y valorás la confianza.", careers: "Fuerzas de Seguridad, Derecho, Administración Pública, Gestión de Riesgos." },
  { name: "Entusiasta", desc: "Sos creativo/a, espontáneo/a y lleno/a de energía.", careers: "Publicidad, Turismo, Periodismo, Emprendimiento, Entretenimiento, Comunicación Digital." },
  { name: "Desafiador", desc: "Sos directo/a, decidido/a y protector/a.", careers: "Liderazgo Empresarial, Política, Derecho, Fuerzas Armadas, Emprendimiento, Dirección." },
  { name: "Pacificador", desc: "Sos tranquilo/a, empático/a y buen mediador/a.", careers: "Mediación, Diplomacia, Trabajo Social, Psicología, Relaciones Internacionales, Educación." },
];
const ENEA_MIN = 4;  // 4 preguntas por tipo, de 1 a 5 puntos
const ENEA_MAX = 20;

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
  const p = d.puntajes || {};
  const riasec = {};
  for (const k of Object.keys(RIASEC)) {
    if (!Number.isInteger(p[k]) || p[k] < 0) return null;
    riasec[k] = p[k];
  }
  const total = Object.values(riasec).reduce((a, b) => a + b, 0);
  if (total !== RIASEC_TOTAL) return null;

  const { menor, edad, localidad, contexto } = datosPersona(d);
  const sorted = Object.entries(riasec).sort((a, b) => b[1] - a[1]);
  const top3 = sorted.slice(0, 3).map(([k, v]) => `${RIASEC[k].name} (${v}/${total})`).join(", ");
  const scoresSummary = Object.entries(riasec).map(([k, v]) => `${RIASEC[k].name}: ${v}/${total}`).join(", ");
  const topDim = sorted[0][0];
  const secondDim = sorted[1][0];
  const instruccion = menor
    ? `ATENCION: Esta persona tiene ${edad} y es adolescente. Usa tono cercano y motivador, sin lenguaje corporativo. Habla de carreras universitarias y tecnicas en Argentina (UBA, UNC, UNLP, UNNE, UTN). No uses palabras como reconversion, mercado laboral o perfil profesional. En titular_linkedin escribe una frase motivadora sobre quien es esta persona, no un titulo de LinkedIn. En estilo_trabajo describe como aprende y se relaciona con proyectos, no como se comporta en el trabajo.`
    : `Genera un perfil profesional personalizado. Areas y carreras orientadas al mercado laboral argentino (UBA, UNC, UNLP, etc.). Adapta al momento vital.`;
  return `Sos un experto en orientacion vocacional basada en el modelo Holland/RIASEC, con profundo conocimiento del mercado laboral argentino. Una persona completo un test vocacional.\n\nDATOS: Edad: ${edad}, Localidad: ${localidad}\nMOMENTO VITAL: ${contexto}\n\nPUNTAJES RIASEC (sobre ${total} respuestas):\n${scoresSummary}\n\nDIMENSION PRINCIPAL: ${RIASEC[topDim].name} - ${RIASEC[topDim].desc}\nDIMENSION SECUNDARIA: ${RIASEC[secondDim].name} - ${RIASEC[secondDim].desc}\nPERFIL TOP 3: ${top3}\n\n${instruccion}\n\nResponde SOLO con JSON puro (sin markdown ni backticks). IMPORTANTE: no uses comillas dobles dentro de los valores de texto, no uses apostrofes ni caracteres especiales. Solo texto plano:\n{"titulo":"Nombre del perfil vocacional","subtitulo":"Frase esencia laboral","descripcion":"3 parrafos en segunda persona separados por \\n\\n","area_principal":"Area vocacional principal (1 sola)","area_principal_desc":"2-3 oraciones en segunda persona","areas":["5-6 areas adicionales"],"fortalezas":["5 fortalezas laborales"],"desafios":["4 desafios con empatia"],"competencias_linkedin":["6-8 competencias como sustantivos"],"estilo_trabajo":"Frase que empiece con Soy una persona que...","entornos":"2-3 entornos laborales orientados a Argentina","titular_linkedin":"Titular de maximo 10 palabras"}`;
}

function promptEneagrama(d) {
  const p = d.puntajes;
  if (!Array.isArray(p) || p.length !== ENEA.length) return null;
  if (!p.every(v => Number.isInteger(v) && v >= ENEA_MIN && v <= ENEA_MAX)) return null;
  const esTipo = i => Number.isInteger(i) && i >= 0 && i < ENEA.length;
  if (!esTipo(d.principal) || !esTipo(d.secundario) || d.principal === d.secundario) return null;

  const { menor, edad, localidad, contexto } = datosPersona(d);
  const top = ENEA[d.principal];
  const lugar = i => i === d.principal ? 0 : i === d.secundario ? 1 : 2;
  const scoresSummary = p.map((s, i) => ({ i, s })).sort((a, b) => b.s - a.s || lugar(a.i) - lugar(b.i))
    .map(({ i, s }) => `${ENEA[i].name}: ${s}/${ENEA_MAX}`).join(", ");
  const instruccion = menor
    ? `ATENCION: Esta persona tiene ${edad} y es adolescente. Usa tono cercano y motivador, sin lenguaje corporativo. Habla de carreras universitarias y tecnicas en Argentina (UBA, UNC, UNLP, UNNE, UTN). No uses palabras como reconversion, mercado laboral o perfil profesional. En titular_linkedin escribe una frase motivadora sobre quien es esta persona. En estilo_trabajo describe como aprende y se relaciona con los demas, no como trabaja en una empresa.`
    : `Genera un analisis profundo y personalizado. Areas y carreras orientadas al mercado laboral argentino. Adapta al momento vital.`;
  return `Sos un experto en eneagrama y orientacion vocacional, con profundo conocimiento del mercado laboral argentino.\n\nDATOS: Edad: ${edad}, Localidad: ${localidad}\nMOMENTO VITAL: ${contexto}\nPUNTAJES: ${scoresSummary}\nTIPO PRINCIPAL: ${top.name} (${p[d.principal]}/${ENEA_MAX})\nTIPO SECUNDARIO: ${ENEA[d.secundario].name} (${p[d.secundario]}/${ENEA_MAX})\nDESCRIPCION BASE: ${top.desc}\nORIENTACION BASE: ${top.careers}\n\n${instruccion}\n\nResponde SOLO con JSON puro (sin markdown ni backticks). IMPORTANTE: no uses comillas dobles dentro de los valores de texto, no uses apostrofes ni caracteres especiales. Solo texto plano:\n{"analisis":"3 parrafos en segunda persona separados por \\n\\n, incorporando tipo secundario","area_principal":"Area vocacional principal (1 sola)","area_principal_desc":"2-3 oraciones en segunda persona","areas":["5-6 areas adicionales"],"fortalezas":["5 fortalezas del tipo"],"desafios":["4 desafios con empatia"],"competencias_linkedin":["6-8 competencias como sustantivos"],"estilo_trabajo":"Frase que empiece con Soy una persona que...","entornos":"2-3 entornos laborales orientados a Argentina","titular_linkedin":"Titular de maximo 10 palabras"}`;
}

function armarPedido(d) {
  if (d.herramienta === "vocacional") return { prompt: promptVocacional(d), max_tokens: 1500 };
  if (d.herramienta === "eneagrama") return { prompt: promptEneagrama(d), max_tokens: 1200 };
  return { prompt: null };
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
  console.log("Pedido recibido:", body.analizar ? "analizar" : body.guardar ? "guardar" : "desconocido");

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

    // Las versiones de prueba de Netlify (algo--sitio.netlify.app) no escriben en la planilla real
    const host = (event.headers && event.headers.host) || "";
    if (host.includes("--")) {
      console.log("Versión de prueba: no se guarda");
      return {
        statusCode: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ ok: true, prueba: true })
      };
    }

    try {
      // 1. Obtener token de acceso con JWT
      const serviceEmail = process.env.GOOGLE_SERVICE_EMAIL;
      const privateKey = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');
      const spreadsheetId = "15KkYubGSsS7x2k259YWmBtVRtdgK-la8haSmqiuaJcU";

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

      // 3. Agregar fila a Google Sheets
      const fecha = new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });
      const values = [[
        d.nombre || "",
        d.email || "",
        d.edad || "",
        d.localidad || "",
        d.herramienta || "",
        d.contexto || "",
        d.perfil || "",
        fecha,
        // Columnas nuevas (I a P): siempre después de las originales, para no mover las existentes
        d.consentimiento || "",
        b.digital || "",
        b.conexion || "",
        b.distancia || "",
        b.falta || "",
        b.freno || "",
        d.puntajes || "",
        d.version || ""
      ]];

      const sheetsResponse = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A:P:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${tokenData.access_token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ values })
        }
      );

      const sheetsData = await sheetsResponse.json();
      if (!sheetsResponse.ok) {
        throw new Error("Google Sheets rechazó la fila: " + (sheetsData.error && sheetsData.error.message));
      }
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

  return { statusCode: 400, body: "Bad request" };
};
