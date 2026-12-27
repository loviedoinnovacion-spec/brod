// Textos del informe: los usan la página (index.html) y el correo con el resultado (netlify/functions/correo.js).
// Acá no hay nada de la pantalla: cada función recibe las respuestas y devuelve el texto.
if(typeof module!=='undefined')Object.assign(globalThis,require('./preguntas.js'),require('./estudios.js'));

// ── VOCACIONAL ──
const RIASEC_LABELS={
  R:{name:"Realista",desc:"Orientado/a a lo práctico, manual y concreto"},
  I:{name:"Investigador",desc:"Analítico/a, curioso/a y orientado/a al conocimiento"},
  A:{name:"Artístico",desc:"Creativo/a, expresivo/a y original"},
  S:{name:"Social",desc:"Empático/a, colaborativo/a y orientado/a a las personas"},
  E:{name:"Emprendedor",desc:"Líder, ambicioso/a y persuasivo/a"},
  C:{name:"Convencional",desc:"Organizado/a, metódico/a y estructurado/a"}
};
function tituloPerfil(letras){
  const [a,b]=ordenarPerfiles(letras);
  if(!b.n)return RIASEC_LABELS[a.k].name;
  return `${RIASEC_LABELS[a.k].name} ${b.k==='I'?'e':'y'} ${RIASEC_LABELS[b.k].name}`;
}
function textoPorque(letras){
  const [a,b,c]=ordenarPerfiles(letras);
  const nom=x=>`<strong>${RIASEC_LABELS[x.k].name}</strong>`;
  const vez=x=>x.n===1?'1 vez':`${x.n} veces`;
  const parejo=b.n&&a.n-c.n<=1;
  const cuenta=!b.n?`En las ${letras.length} preguntas elegiste la opción del perfil ${nom(a)}.`
    :a.n===b.n?`De ${letras.length} preguntas, elegiste ${vez(a)} la opción del perfil ${nom(a)} y otras ${a.n} la del perfil ${nom(b)}: es un empate.`
    :`De ${letras.length} preguntas, elegiste ${vez(a)} la opción del perfil ${nom(a)} y ${vez(b)} la del perfil ${nom(b)}.`;
  const ej=letras.map((l,i)=>({l,i})).filter(x=>x.l===a.k);
  const tres=ej.length<=3?ej:[ej[0],ej[Math.floor(ej.length/2)],ej[ej.length-1]];
  return `<p>${cuenta}${parejo?' Tus respuestas quedaron muy repartidas, así que tomá este resultado como un punto de partida.':''}</p>`
    +`<p>Algunas respuestas que te llevaron a ${nom(a)}:</p><ul class="porque-lista">${tres.map(({i})=>`<li>${VQUESTIONS[i].text} <strong>${VQUESTIONS[i].opts[VQUESTIONS[i].dims.indexOf(a.k)]}.</strong></li>`).join('')}</ul>`;
}
// Frases textuales de avisos reales para los dos perfiles principales (preguntas.js)
function textoAvisos(letras,momento){
  return enLosAvisos(letras).map(p=>`<p><strong>${RIASEC_LABELS[p.k].name}.</strong> Los avisos lo piden así:</p><ul style="margin:8px 0 12px 20px;">${p.frases.map(x=>`<li style="margin-bottom:10px;"><strong>“${x.f}”</strong><br>Es decir: ${x.d}<br><span style="font-size:13px;color:var(--muted);">${x.a}</span></li>`).join('')}</ul>${p.nota?`<p>${p.nota}</p>`:''}`).join('')+`<p style="margin-bottom:12px;">${MOMENTOS[momentoValido(momento)].avisos}</p><p style="font-size:13px;color:var(--muted);">${AVISOS_FUENTE}</p>`;
}
const enlaceExterno=(url,texto)=>`<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;
const textoCursos=cursos=>`<p>${cursos.join(', ')}.</p><p>No están abiertos todo el año ni en todas las provincias. Buscá los de la tuya en ${enlaceExterno(CURSOS_URL,'Formando Capital Humano')}, la página oficial para todo el país.</p>`;
// Lista fija de estudios.js. En pantalla cada área se abre y se cierra; en el PDF y en el correo van todas abiertas.
function textoEstudios(letras,momento,provincia,todoAbierto){
  const nea=NEA.includes(provincia);
  const e=queEstudiar(letras,momento);
  const link=enlaceExterno;
  const enlace=([l,años])=>`${link(LUGARES[l].url,LUGARES[l].n)}${años?` (${años} años)`:''}`;
  const enPais=x=>`<h4>En toda la Argentina</h4><ul><li>Universidades: en la ${link(GUIA_URL,'Guía de Carreras Universitarias')} elegí tu provincia y ${x.guia.map(([area,...disc])=>`el área “${area}” con la disciplina ${disc.map(d=>`“${d}”`).join(', ').replace(/, ([^,]*)$/,' o $1')}`).join('; o ')}.</li>${x.tec?`<li>Tecnicaturas: elegí tu provincia y escribí “${x.tec}” en el ${link(TECNICATURAS_URL,'catálogo nacional')}.</li>`:''}</ul>`;
  const enNea=x=>`${x.grupos.map(g=>`<h4>${g.titulo}</h4><ul>${g.carreras.map(([n,...donde])=>`<li><strong>${n}.</strong> ${donde.map(enlace).join(' · ')}</li>`).join('')}</ul>`).join('')}`;
  const areas=e.areas.map((x,i)=>`<details class="estudio"${todoAbierto||!i?' open':''}><summary>${x.n}<span>${x.rama}</span></summary>${nea?enNea(x)+enPais(x):enPais(x)+enNea(x)}</details>`).join('');
  const cursos=`<div class="estudio"><h4>Cursos y oficios</h4>${textoCursos(e.cursos)}</div>`;
  return `<p>Estas opciones van con lo que te interesa. En cada área vas a ver ${nea?'qué hay en el nordeste (NEA) y cómo buscar en toda la Argentina':'cómo buscar en toda la Argentina y qué hay en el nordeste (NEA)'}. ${e.cortoPrimero?'Primero está lo más corto.':'Tocá cada área para ver las carreras.'}</p>${e.cortoPrimero?cursos+areas:areas+cursos}<p style="font-size:13px;color:var(--muted);margin-top:14px;">No son las únicas opciones. Qué áreas van con cada perfil lo decidimos en BrOD. Revisamos la lista en ${ESTUDIOS_REVISADO}. Los profesorados también se estudian en institutos: consultá en el ministerio de educación de tu provincia. Antes de anotarte, confirmá en la página de cada institución si la inscripción está abierta.</p>`;
}

// ── ENEAGRAMA ──
const SCALE_LABELS=["Nada que ver conmigo","Poco","A veces","Bastante","Muy yo"];
const ENEA_SECTIONS=[
  {tipo:"Perfeccionista",questions:["Me molesta cuando las cosas están mal hechas.","Me cuesta relajarme cuando algo no salió perfecto.","Me gusta organizar y mejorar lo que no funciona.","Soy exigente conmigo mismo/a."]},
  {tipo:"Ayudador",questions:["Me siento bien cuando puedo ayudar a alguien.","A veces priorizo a otros antes que a mí.","Me gusta que me necesiten.","Me cuesta decir que no."]},
  {tipo:"Triunfador",questions:["Me motiva destacarme.","Me adapto rápido para alcanzar objetivos.","Me gusta sentir que soy exitoso/a.","Me esfuerzo por mostrar mi mejor versión."]},
  {tipo:"Individualista",questions:["Me siento diferente al resto.","Expreso mucho lo que siento.","Me atraen actividades artísticas.","Me afecta mucho lo que vivo emocionalmente."]},
  {tipo:"Observador",questions:["Prefiero observar antes que hablar.","Me interesa entender cómo funcionan las cosas.","Disfruto investigar temas a fondo.","Necesito tiempo a solas."]},
  {tipo:"Leal",questions:["Pienso en posibles problemas antes de actuar.","Busco seguridad antes de decidir.","Me preocupa equivocarme.","Necesito confiar en quien me guía."]},
  {tipo:"Entusiasta",questions:["Me aburro fácilmente si algo es repetitivo.","Tengo muchas ideas nuevas.","Me gusta probar cosas distintas.","Me cuesta quedarme en una sola opción."]},
  {tipo:"Desafiador",questions:["No me gusta que me digan qué hacer.","Defiendo mis ideas con fuerza.","Me gusta tomar decisiones.","Prefiero actuar antes que esperar."]},
  {tipo:"Pacificador",questions:["Evito conflictos.","Me adapto para que haya paz.","Escucho diferentes puntos de vista.","Soy paciente."]},
];
// Los textos de cada tipo están en preguntas.js (ENEA_TEXTOS), en este mismo orden.
const PROFILES=[
  {name:"Perfeccionista",emoji:"✅",color:"#1e3a8a"},
  {name:"Ayudador",emoji:"🤝",color:"#d97706"},
  {name:"Triunfador",emoji:"🏆",color:"#b45309"},
  {name:"Individualista",emoji:"🎨",color:"#7c3aed"},
  {name:"Observador",emoji:"🔍",color:"#0891b2"},
  {name:"Leal",emoji:"🛡️",color:"#059669"},
  {name:"Entusiasta",emoji:"🚀",color:"#dc2626"},
  {name:"Desafiador",emoji:"💪",color:"#991b1b"},
  {name:"Pacificador",emoji:"☮️",color:"#065f46"},
];
const ENEA_MAX=ENEA_SECTIONS[0].questions.length*5;
function getOffset(sec){return ENEA_SECTIONS.slice(0,sec).reduce((s,x)=>s+x.questions.length,0);}
function textoPorqueEnea(sorted,respuestas){
  const [primero,segundo,tercero]=sorted;
  const nombre=x=>PROFILES[x.i].name;
  const offset=getOffset(primero.i);
  const marcadas=ENEA_SECTIONS[primero.i].questions
    .map((frase,i)=>({frase,valor:respuestas[offset+i]}))
    .filter(x=>x.valor>=4).sort((a,b)=>b.valor-a.valor);
  const lista=marcadas.map(x=>`<li>${x.frase} <strong>${SCALE_LABELS[x.valor-1]}</strong></li>`).join('');
  const parrafos=[
    `Cada tipo tiene cuatro frases. En las del tipo ${nombre(primero)} sumaste ${primero.s} puntos de ${ENEA_MAX}, tu puntaje más alto.`,
    marcadas.length?`${marcadas.length>1?'Estas son las frases con las que más te identificaste':'Esta es la frase con la que más te identificaste'}:</p><ul style="margin:8px 0 12px 20px;">${lista}</ul><p>`:'En ninguna de esas frases marcaste «Bastante» ni «Muy yo», así que este tipo se te parece poco.',
    primero.s-tercero.s<=1?'Tus puntajes más altos quedaron casi iguales: este tipo es uno entre varios que se te parecen lo mismo.'
      :`Después te salió ${nombre(segundo)}, con ${segundo.s} puntos. ${ENEA_TEXTOS[segundo.i].desc}`,
  ];
  return parrafos.map(p=>`<p>${p}</p>`).join('').replace(/<p><\/p>/g,'');
}
function textoEmpate(sorted){
  const otros=sorted.slice(1).filter(x=>x.s===sorted[0].s).map(x=>PROFILES[x.i].name);
  return otros.length?` Tuviste el mismo puntaje en: ${otros.join(', ')}.`:'';
}

if(typeof module!=='undefined')module.exports={RIASEC_LABELS,tituloPerfil,textoPorque,textoAvisos,textoCursos,textoEstudios,ENEA_SECTIONS,PROFILES,ENEA_MAX,getOffset,textoPorqueEnea,textoEmpate};
