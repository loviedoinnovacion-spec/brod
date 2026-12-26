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
  console.log("Pedido recibido:", body.prompt ? "analizar" : body.guardar ? "guardar" : "desconocido");

  // ── LLAMADA A LA API DE ANTHROPIC ──
  if (body.prompt) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: body.max_tokens || 1500,
        messages: [{ role: "user", content: body.prompt }]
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
        // Columnas nuevas (I a R): siempre después de las originales, para no mover las existentes
        d.consentimiento || "",
        d.estadistica || "",
        d.adulto || "",
        b.digital || "",
        b.conexion || "",
        b.distancia || "",
        b.falta || "",
        b.freno || "",
        d.puntajes || "",
        d.version || ""
      ]];

      const sheetsResponse = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A:R:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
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
