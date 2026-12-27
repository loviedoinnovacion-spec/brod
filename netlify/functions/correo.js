// Manda el resultado del test por correo, con Brevo.
// Quien llama manda solo respuestas: todos los textos se arman acá o llevan la firma de analyze.js,
// así nadie puede usar esta función para mandar un mensaje propio a nombre de BrOD.
const { VQUESTIONS, ENEA_TEXTOS, MOMENTOS, momentoValido, areaPrincipal, loQueInteresa, paraProbar, ordenarPerfiles, competenciasParaElegir, presentacion } = require("../../preguntas.js");
const { queEstudiar } = require("../../estudios.js");
const { LOCALIDADES } = require("../../localidades.js");
const { RIASEC_LABELS, tituloPerfil, textoPorque, textoAvisos, textoCursos, textoEstudios, ENEA_SECTIONS, PROFILES, ENEA_MAX, getOffset, textoPorqueEnea, textoEmpate } = require("../../informe.js");
const { firmaValida } = require("../../firma.js");

const SITIO = "https://brod-orientacion.netlify.app";
const REMITENTE = { name: "BrOD", email: "resultados@brod.com.ar" };
const RESPONDER_A = { name: "BrOD", email: "brod.brechas@gmail.com" };
// Para que nadie llene de correos la casilla de otra persona
const MAXIMO_POR_DIA = 3;

const ESTUDIA = ["Qué estudiar", "Las dos cosas"];
const TRABAJA = ["De qué trabajar", "Las dos cosas"];

const escapar = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lista = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
const seccion = (titulo, html) => `<h2>${titulo}</h2>${html}`;

// Los correos no leen los estilos de la página: cada etiqueta lleva el suyo
const ESTILOS = {
  h2: "font-size:18px;line-height:1.4;color:#1e3a8a;margin:32px 0 10px;padding-bottom:6px;border-bottom:2px solid #dbeafe;",
  h3: "font-size:16px;line-height:1.4;color:#1a1a2e;margin:22px 0 4px;",
  h4: "font-size:14px;line-height:1.4;color:#1e3a8a;margin:14px 0 4px;",
  p: "margin:0 0 12px;",
  ul: "margin:0 0 12px;padding-left:20px;",
  li: "margin-bottom:8px;",
  a: "color:#1e3a8a;"
};
function paraCorreo(html) {
  return html
    .replace(/<details[^>]*><summary>(.*?)<span>(.*?)<\/span><\/summary>/g, "<div><h3>$1</h3><p>$2</p>")
    .replace(/<\/details>/g, "</div>")
    .replace(/ class="[^"]*"/g, "")
    .replace(/<(h2|h3|h4|p|ul|li|a)( [^>]*)?>/g, (m, etiqueta, resto = "") => `<${etiqueta}${resto.replace(/ style="[^"]*"/g, "")} style="${ESTILOS[etiqueta]}">`)
    .replace(/<span[^>]*>|<\/span>/g, "");
}

// Lo que escribió la IA: solo si está firmado y no trae nada que parezca un enlace o una dirección
function textoIA(ia) {
  if (!firmaValida(ia)) return null;
  try {
    const r = JSON.parse(ia.texto.slice(ia.texto.indexOf("{"), ia.texto.lastIndexOf("}") + 1));
    const limpio = t => typeof t === "string" && t.length < 1500 && !/[@\\<>]|:\/\/|www|[^\s.]\.[^\s.]/.test(t);
    const areas = Array.isArray(r.areas) ? r.areas : [];
    if (![r.subtitulo, r.descripcion, r.entornos, ...areas].every(limpio)) return null;
    return { subtitulo: escapar(r.subtitulo), parrafos: r.descripcion.split(/\n+/).map(escapar), areas: areas.map(escapar), entornos: escapar(r.entornos) };
  } catch (e) {
    return null;
  }
}

function informeVocacional(d) {
  if (typeof d.respuestas !== "string" || !/^[RIASEC]+$/.test(d.respuestas) || d.respuestas.length !== VQUESTIONS.length) return null;
  const letras = d.respuestas.split("");
  const provincia = Object.hasOwn(LOCALIDADES, d.provincia) ? d.provincia : "";
  const momento = momentoValido(d.contexto);
  const area = areaPrincipal(letras);
  const ia = textoIA(d.ia);
  const estudia = ESTUDIA.includes(d.busca), trabaja = TRABAJA.includes(d.busca);
  const partes = [
    seccion("Por qué te salió esto", textoPorque(letras) + (ia ? ia.parrafos.map(p => `<p>${p}</p>`).join("") : "")),
    seccion("Tu área vocacional principal", `<p><strong>${area.nombre}.</strong> ${area.desc}</p>`),
    seccion("Lo que más te interesa", lista(loQueInteresa(letras)))
  ];
  if (estudia) partes.push(seccion("Qué podés estudiar", textoEstudios(letras, momento, provincia, true)));
  if (trabaja) {
    if (ia) partes.push(seccion("Trabajos y oficios para mirar", lista(ia.areas)));
    partes.push(
      seccion("Así aparece tu perfil en los avisos", textoAvisos(letras, momento)),
      seccion("Cómo presentarte", `<p>¿Con cuáles te identificás? ${competenciasParaElegir(letras).join(", ")}.</p><p><strong>Para tu CV</strong><br>Objetivo: ${presentacion([], momento).objetivo}</p>`)
    );
    if (ia) partes.push(seccion("Dónde podrías estar a gusto", `<p>${ia.entornos}</p>`));
    if (!estudia) partes.push(seccion("Cursos cortos y oficios", textoCursos(queEstudiar(letras, momento).cursos)));
  }
  partes.push(
    seccion("Para probar antes de decidir", `<p>${MOMENTOS[momento].probar}</p>${lista(paraProbar(letras, momento))}`),
    seccion("Tu perfil RIASEC", lista(ordenarPerfiles(letras).map(({ k, n }) => `${RIASEC_LABELS[k].name}: ${n}/${letras.length}`)))
  );
  return { asunto: "Tu perfil vocacional", titulo: tituloPerfil(letras), subtitulo: ia ? ia.subtitulo : "", cuerpo: partes.join("") };
}

function informeEneagrama(d) {
  const total = ENEA_SECTIONS.reduce((s, x) => s + x.questions.length, 0);
  const r = d.respuestas;
  if (!Array.isArray(r) || r.length !== total || !r.every(v => Number.isInteger(v) && v >= 1 && v <= 5)) return null;
  const puntos = ENEA_SECTIONS.map((x, i) => r.slice(getOffset(i), getOffset(i) + x.questions.length).reduce((s, v) => s + v, 0));
  // En un empate, la página ya eligió uno al azar: el correo muestra el mismo
  if (puntos[d.principal] !== Math.max(...puntos)) return null;
  const orden = puntos.map((s, i) => ({ i, s })).sort((a, b) => b.s - a.s || (b.i === d.principal) - (a.i === d.principal));
  const textos = ENEA_TEXTOS[d.principal];
  return {
    asunto: "Tu resultado del eneagrama",
    titulo: PROFILES[d.principal].name,
    subtitulo: textos.desc + textoEmpate(orden),
    cuerpo: [
      seccion("Por qué te salió esto", textoPorqueEnea(orden, r)),
      seccion("Lo que suele importarle a este tipo", lista(textos.importa)),
      seccion("Preguntas para pensar", lista(textos.pensar)),
      seccion("Puntajes por tipo", lista(orden.map(({ i, s }) => `${PROFILES[i].name}: ${s}/${ENEA_MAX}`))),
      seccion("Tené en cuenta", "<p>El eneagrama es una herramienta de autoconocimiento. No es una orientación laboral ni dice de qué trabajar o qué estudiar.</p>")
    ].join("")
  };
}

function plantilla({ asunto, titulo, subtitulo, cuerpo }) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${asunto}</title></head>
<body style="margin:0;background:#f7f6f2;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#374151;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;">
<div style="background:#1e3a8a;color:#ffffff;padding:32px 24px;text-align:center;"><div style="font-size:13px;margin-bottom:8px;">BrOD · ${asunto}</div><h1 style="font-size:28px;line-height:1.2;margin:0 0 8px;color:#ffffff;">${titulo}</h1><div>${subtitulo}</div></div>
<div style="padding:4px 24px 24px;">${paraCorreo(cuerpo)}
<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid #dddddd;font-size:13px;color:#555555;">Recibís este correo porque alguien pidió este resultado en <a href="${SITIO}" style="color:#1e3a8a;">el test de BrOD</a> y escribió esta dirección. Si no fue tu caso, podés ignorarlo. Para consultas, respondé este correo o escribí a brod.brechas@gmail.com.</p></div></div></body></html>`;
}

const responder = (statusCode, cuerpo) => ({ statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
const brevo = (ruta, opciones = {}) => fetch(`https://api.brevo.com/v3/${ruta}`, { ...opciones, headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" } });

async function enviadosHoy(email) {
  const res = await brevo(`smtp/statistics/events?days=1&event=requests&limit=${MAXIMO_POR_DIA}&email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error(`Brevo no informó los envíos: ${res.status}`);
  return ((await res.json()).events || []).length;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return responder(405, { error: "Método no permitido" });
  if (!process.env.BREVO_API_KEY) return responder(503, { error: "El correo no está configurado" });
  // Las versiones de prueba de Netlify (algo--sitio.netlify.app) no mandan correos
  if (((event.headers && event.headers.host) || "").includes("--")) return responder(503, { error: "Versión de prueba" });

  let d;
  try { d = JSON.parse(event.body); } catch (e) { return responder(400, { error: "Pedido inválido" }); }
  if (!d || typeof d.email !== "string" || d.email.length > 254 || !/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(d.email)) return responder(400, { error: "Correo inválido" });
  // A los menores de 18 no se les pide el email
  const edad = parseInt(d.edad, 10);
  if (!(edad >= 18 && edad < 120)) return responder(400, { error: "Edad inválida" });
  const informe = d.herramienta === "vocacional" ? informeVocacional(d) : d.herramienta === "eneagrama" ? informeEneagrama(d) : null;
  if (!informe) return responder(400, { error: "Pedido inválido" });

  try {
    if (await enviadosHoy(d.email) >= MAXIMO_POR_DIA) return responder(429, { error: "Ya mandamos varios correos hoy a esta dirección" });
    const res = await brevo("smtp/email", {
      method: "POST",
      body: JSON.stringify({ sender: REMITENTE, to: [{ email: d.email }], replyTo: RESPONDER_A, subject: `${informe.asunto} · BrOD`, htmlContent: plantilla(informe), tags: ["resultado-test"] })
    });
    if (!res.ok) throw new Error(`Brevo rechazó el envío: ${res.status} ${(await res.json().catch(() => ({}))).code || ""}`);
    return responder(200, { ok: true });
  } catch (err) {
    // Sin el email: no van datos personales a los registros
    console.error(err.message);
    return responder(502, { error: "No se pudo mandar el correo" });
  }
};
