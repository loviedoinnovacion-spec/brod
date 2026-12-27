// Preguntas del perfil vocacional. Las usan la página (index.html) y la función que arma
// el texto para la IA (netlify/functions/analyze.js), así que se cambian solo acá.
// Cada pregunta tiene seis opciones, una por perfil. Cada perfil aparece 4 veces en cada posición.
const VQUESTIONS=[
  {cat:"Actividades prácticas",text:"¿Qué preferís hacer en tu tiempo libre?",opts:["Leer o estudiar sobre temas que me interesan","Crear algo artístico o expresivo","Arreglar o construir cosas con las manos","Acompañar o ayudar a alguien que me necesita","Ordenar mis cosas, mis cuentas o mi agenda","Organizar eventos o salidas con amigos"],dims:["I","A","R","S","C","E"]},
  {cat:"Entorno de trabajo",text:"¿En qué tipo de entorno te sentís más cómodo/a trabajando?",opts:["En un lugar ordenado, con tareas y horarios claros","Al aire libre o en espacios físicos activos","En una oficina con personas y reuniones","En un laboratorio o lugar de experimentación","En un lugar donde atienda o acompañe a personas","En un estudio creativo o lugar con libertad visual"],dims:["C","R","E","I","S","A"]},
  {cat:"Herramientas",text:"Si tuvieras que aprender algo nuevo mañana, ¿qué elegirías?",opts:["Programar o analizar datos","Dibujar, fotografiar o diseñar","Usar una herramienta o maquinaria nueva","Primeros auxilios o cómo acompañar a otras personas","Llevar cuentas o manejar planillas","Hablar en público o negociar"],dims:["I","A","R","S","C","E"]},
  {cat:"Resolución de problemas",text:"Frente a un problema, ¿cuál es tu primer impulso?",opts:["Tomo la iniciativa y reparto las tareas","Hago una lista y sigo los pasos en orden","Consulto con otros y busco consenso","Busco soluciones concretas y las ejecuto","Improviso y confío en mi intuición","Investigo y analizo antes de actuar"],dims:["E","C","S","R","A","I"]},
  {cat:"Curiosidad intelectual",text:"¿Qué tipo de preguntas te generan más entusiasmo?",opts:["¿Cómo se puede expresar esta idea?","¿Por qué las personas actúan así?","¿Cómo funciona esto exactamente?","¿Cómo convierto esto en un proyecto o un negocio?","¿Cómo se arma o se arregla esto?","¿Cómo podemos organizarnos mejor?"],dims:["A","S","I","E","R","C"]},
  {cat:"Aprendizaje",text:"¿Cómo preferís aprender algo nuevo?",opts:["Aprendiendo en grupo o con un mentor","Con un desafío y una meta que alcanzar","A través de ejemplos visuales o narrativos","Siguiendo un programa ordenado, paso a paso","Leyendo teoría y profundizando conceptos","Experimentando y probando yo mismo/a"],dims:["S","E","A","C","I","R"]},
  {cat:"Proyectos",text:"¿Qué tipo de proyecto te motivaría más?",opts:["Ordenar la información de una organización","Diseñar un sistema técnico o mecánico","Coordinar un equipo para un objetivo común","Investigar un fenómeno natural o social","Ayudar a un grupo de personas a resolver un problema","Producir una obra o contenido creativo"],dims:["C","R","E","I","S","A"]},
  {cat:"Trabajo intelectual",text:"Cuando leés o estudiás, ¿qué te resulta más satisfactorio?",opts:["Encontrar ideas para un proyecto o un negocio","Tener el tema ordenado, con apuntes y resúmenes claros","Aplicar lo aprendido con otras personas","Poder usarlo para hacer o arreglar algo","Imaginar posibilidades nuevas a partir de lo que leo","Llegar a conclusiones después de mucho análisis"],dims:["E","C","S","R","A","I"]},
  {cat:"Expresión personal",text:"¿Cómo expresás mejor lo que sentís o pensás?",opts:["A través de acciones concretas","Con argumentos y datos","Por escrito, de forma clara y ordenada","Con imágenes, música, escritura o diseño","Convenciendo y entusiasmando a otros","Hablando y conectando con otros"],dims:["R","I","C","A","E","S"]},
  {cat:"Creatividad",text:"¿Qué valorás más en un trabajo?",opts:["Que sea estable y con reglas claras","Que sea práctico y pueda hacer cosas con las manos","Que me permita crecer, liderar y tomar decisiones","Que sea riguroso e intelectualmente desafiante","Que implique colaboración y relaciones humanas","Que me dé libertad para ser creativo/a"],dims:["C","R","E","I","S","A"]},
  {cat:"Estética",text:"¿Cuál de estas actividades disfrutarías más?",opts:["Enseñarle a alguien algo que sé","Liderar una reunión o presentación","Escribir, ilustrar o componer algo propio","Organizar un archivo, un presupuesto o una agenda","Analizar datos para encontrar patrones","Construir o reparar algo físico"],dims:["S","E","A","C","I","R"]},
  {cat:"Ambigüedad",text:"¿Cómo te sentís frente a situaciones abiertas, sin una respuesta clara?",opts:["Me entusiasma, disfruto explorar","Prefiero decidir en conjunto","Me interesa encontrar la respuesta correcta","Decido rápido y avanzo, aunque falte información","Pruebo algo concreto y veo si funciona","Me genera ansiedad, prefiero instrucciones claras"],dims:["A","S","I","E","R","C"]},
  {cat:"Relaciones interpersonales",text:"¿Qué rol solés tener en un grupo?",opts:["El que escucha y sostiene al grupo","El que toma la iniciativa y conduce","El que propone ideas nuevas o diferentes","El que cuida el orden, los tiempos y los detalles","El que piensa y analiza la situación","El que hace y ejecuta las tareas"],dims:["S","E","A","C","I","R"]},
  {cat:"Motivación social",text:"¿Qué te hace sentir que tu trabajo tiene sentido?",opts:["Que alcancé una meta difícil o hice crecer algo","Que todo quedó en orden y bien hecho","Que ayudé a alguien o mejoré algo para otros","Ver resultados concretos y tangibles","Que creé algo que impacta o emociona","Que el análisis que hice fue correcto"],dims:["E","C","S","R","A","I"]},
  {cat:"Comunicación",text:"¿Cómo preferís comunicarte en el trabajo?",opts:["A través de presentaciones o recursos visuales","En conversaciones fluidas y empáticas","Con informes detallados y bien fundamentados","Defendiendo una propuesta o negociando","Mostrando cómo se hace, más que hablando","Con instrucciones claras y directas"],dims:["A","S","I","E","R","C"]},
  {cat:"Impacto",text:"Si pudieras elegir, ¿cuál sería tu contribución ideal al mundo?",opts:["Construir infraestructura o soluciones físicas","Generar conocimiento o descubrimientos","Hacer que las instituciones funcionen de forma ordenada y transparente","Crear cultura, arte o experiencias","Crear empresas o proyectos que den trabajo","Mejorar la vida de personas o comunidades"],dims:["R","I","C","A","E","S"]},
  {cat:"Liderazgo",text:"¿Cómo te relacionás con el liderazgo?",opts:["Prefiero escuchar y acompañar antes que mandar","Me siento cómodo/a guiando e inspirando equipos","Lidero desde la visión y la originalidad","Prefiero ejecutar tareas bien definidas","Prefiero liderar desde el conocimiento técnico","Lidero con el ejemplo, haciendo"],dims:["S","E","A","C","I","R"]},
  {cat:"Riesgo",text:"¿Cómo te sentís frente a la incertidumbre y el riesgo?",opts:["Analizo el riesgo antes de decidir","Lo uso para inventar algo distinto","Me arreglo con lo que tengo a mano","Confío en el equipo para navegarlo","Prefiero entornos estables y predecibles","Me motiva, es donde me siento vivo/a"],dims:["I","A","R","S","C","E"]},
  {cat:"Objetivos",text:"¿Cuál de estos objetivos profesionales te moviliza más?",opts:["Tener un puesto estable y hacerlo muy bien","Dominar un oficio o habilidad técnica","Convertirme en referente en mi área","Investigar un tema a fondo y aportar algo nuevo","Generar cambio social o comunitario","Crear algo innovador desde cero"],dims:["C","R","E","I","S","A"]},
  {cat:"Decisiones",text:"¿Cómo tomás decisiones importantes?",opts:["Con análisis de datos y evidencia","Confío en mi intuición y visión","Con criterios prácticos y concretos","Considerando el impacto en las personas","Siguiendo reglas o pasos que ya funcionaron","Apuesto por la opción con más oportunidades, aunque tenga riesgo"],dims:["I","A","R","S","C","E"]},
  {cat:"Organización",text:"¿Cómo describís tu forma de organizarte?",opts:["Caótico/a pero creativo/a","Flexible, me adapto al equipo","Primero analizo el tema y después planifico","Por metas, me enfoco en lo que da resultado","Práctico/a, voy resolviendo mientras hago","Muy ordenado/a, con procesos claros"],dims:["A","S","I","E","R","C"]},
  {cat:"Rutina",text:"¿Cómo preferís estructurar tu semana de trabajo?",opts:["Con trabajo práctico, en movimiento","Con proyectos de investigación de largo plazo","Con tareas rutinarias y bien definidas","Con variedad y sin agenda rígida","Con objetivos desafiantes y libertad para decidir","Con mucho trabajo en equipo y reuniones"],dims:["R","I","C","A","E","S"]},
  {cat:"Atención al detalle",text:"¿Qué actitud tenés frente a los errores o la precisión?",opts:["Son parte de arriesgarse y avanzar","Me molesta mucho cometer errores, soy muy preciso/a","Los asumo en equipo y buscamos soluciones juntos","Los corrijo en el momento y sigo","Los veo como parte del proceso creativo","Los analizo para entender qué falló"],dims:["E","C","S","R","A","I"]},
  {cat:"Entorno laboral ideal",text:"¿Cuál sería tu entorno laboral ideal?",opts:["Un taller, una obra o el campo","Un centro de investigación o universidad","Una empresa grande con procesos claros","Un estudio, una agencia creativa o un espacio cultural","Un emprendimiento propio o una startup","Una organización con fuerte misión social"],dims:["R","I","C","A","E","S"]},
];

// Ordena los perfiles de mayor a menor. "letras" es el perfil elegido en cada pregunta.
// Si empatan, va primero el que se eligió antes: así ningún perfil tiene ventaja fija.
function ordenarPerfiles(letras){
  return ['R','I','A','S','E','C']
    .map(k=>({k,n:letras.filter(l=>l===k).length,primera:letras.indexOf(k)}))
    .sort((a,b)=>b.n-a.n||a.primera-b.primera);
}

// Área principal: textos fijos, uno por cada par de perfiles. No los escribe la IA.
const AREAS={
  RI:{nombre:'Técnica y tecnología',desc:'Es entender cómo funciona un equipo y hacerlo andar. Por ejemplo: reparar computadoras, instalar redes o hacer pruebas en un laboratorio.'},
  RA:{nombre:'Diseño y construcción de objetos',desc:'Es imaginar algo y fabricarlo. Por ejemplo: hacer muebles, ropa, escenografías o piezas en 3D.'},
  RS:{nombre:'Cuidado y enseñanza práctica',desc:'Es ayudar a otras personas haciendo, no solo hablando. Por ejemplo: enseñar un oficio, entrenar un equipo o trabajar en rehabilitación.'},
  RE:{nombre:'Oficio o emprendimiento propio',desc:'Es hacer un trabajo práctico y además manejar el negocio. Por ejemplo: tener un taller, una pequeña constructora o un emprendimiento rural.'},
  RC:{nombre:'Producción y mantenimiento',desc:'Es cuidar que las máquinas, las obras o los materiales estén en orden. Por ejemplo: controlar una producción, manejar un depósito o revisar la seguridad.'},
  IA:{nombre:'Investigación y comunicación',desc:'Es investigar un tema y contarlo de una forma atractiva. Por ejemplo: hacer periodismo, videos educativos o diseño de páginas y aplicaciones.'},
  IS:{nombre:'Salud y educación',desc:'Es estudiar un problema de las personas y ayudar a resolverlo. Por ejemplo: trabajar en enfermería, psicología o docencia.'},
  IE:{nombre:'Desarrollo de proyectos nuevos',desc:'Es buscar una solución a un problema y convertirla en un proyecto. Por ejemplo: crear una aplicación, estudiar un mercado o lanzar un producto.'},
  IC:{nombre:'Datos y sistemas',desc:'Es juntar información, ordenarla y sacar conclusiones. Por ejemplo: analizar datos, programar o hacer estadísticas.'},
  AS:{nombre:'Arte y educación con la comunidad',desc:'Es usar el arte o la comunicación para trabajar con otras personas. Por ejemplo: dar talleres, enseñar música o hacer campañas para una causa.'},
  AE:{nombre:'Comunicación y producción cultural',desc:'Es crear algo y lograr que llegue a la gente. Por ejemplo: hacer publicidad, producir eventos o manejar las redes de una marca.'},
  AC:{nombre:'Diseño y edición',desc:'Es crear cuidando los detalles y los plazos. Por ejemplo: diseñar libros, editar videos o corregir textos.'},
  SE:{nombre:'Coordinación de proyectos con personas',desc:'Es organizar a un grupo para lograr algo en común. Por ejemplo: coordinar un club, un centro cultural o un programa de ayuda en un barrio.'},
  SC:{nombre:'Atención y gestión para las personas',desc:'Es ayudar a que la gente resuelva trámites y problemas. Por ejemplo: trabajar en la administración de una escuela, un hospital o una oficina pública.'},
  EC:{nombre:'Administración y negocios',desc:'Es hacer que un negocio o una oficina funcione y crezca. Por ejemplo: llevar las cuentas, manejar las ventas o administrar un comercio.'},
};
const GUSTOS={
  R:'hacer cosas prácticas',I:'investigar y entender cómo funcionan las cosas',A:'crear y expresarte',
  S:'ayudar a otras personas',E:'llevar adelante proyectos',C:'ordenar y organizar'
};
function areaPrincipal(letras){
  const [a,b]=ordenarPerfiles(letras);
  const par=AREAS[a.k+b.k]||AREAS[b.k+a.k];
  const porque=!b.n?`En el test elegiste siempre opciones de ${GUSTOS[a.k]}.`
    :a.n===b.n?`En el test elegiste por igual opciones de ${GUSTOS[a.k]} y de ${GUSTOS[b.k]}.`
    :`En el test elegiste sobre todo opciones de ${GUSTOS[a.k]}. Después, de ${GUSTOS[b.k]}.`;
  return {nombre:par.nombre,desc:`${par.desc} ${porque}`};
}

// "Lo que más te interesa": dos cosas del perfil principal y una del segundo
const INTERESES={
  R:['Hacer cosas con las manos o con herramientas.','Ver un resultado concreto de lo que hacés.'],
  I:['Entender cómo funcionan las cosas.','Investigar un tema a fondo.'],
  A:['Crear cosas propias.','Tener libertad para probar ideas nuevas.'],
  S:['Ayudar a otras personas.','Trabajar con gente, más que en soledad.'],
  E:['Proponer una idea y llevarla adelante.','Ponerte metas y tomar decisiones.'],
  C:['Que las cosas estén ordenadas.','Tener claro qué hay que hacer y cómo.'],
};
function loQueInteresa(letras){
  const [a,b]=ordenarPerfiles(letras);
  return b.n?[...INTERESES[a.k],INTERESES[b.k][0]]:INTERESES[a.k];
}

// "Así aparece tu perfil en los avisos": frases textuales de avisos reales.
// Fuente: 36 avisos del Portal Empleo (portalempleo.gob.ar), leídos el 26/12/2026.
// Qué frase va con cada perfil es un criterio nuestro. No nombrar a las empresas.
// f: frase textual, d: qué quiere decir, a: de qué aviso salió.
const AVISOS_FUENTE='Leímos 36 avisos del Portal Empleo, el sitio oficial de empleo de la Argentina, el 26/12/2026. Es una muestra chica, no una estadística. Nosotros elegimos qué frase va con cada perfil. El test muestra lo que te interesa. No mide lo que sabés hacer.';
const AVISOS={
  R:{frases:[
    {f:'Reparación de paredes y pisos',d:'arreglar lo que se rompe en un edificio.',a:'Aviso de albañilería, Ciudad de Buenos Aires'},
    {f:'Diagnóstico y detección de fallas mecánicas',d:'descubrir por qué una máquina no anda.',a:'Aviso de mantenimiento de máquinas, Ciudad de Buenos Aires'},
    {f:'Lijar, sopletear, empaquetar',d:'preparar y terminar piezas de madera.',a:'Aviso de ayudante de carpintería, Santa Fe'}]},
  I:{nota:'En estos avisos aparece poco. Con una muestra chica no se puede decir que falte trabajo.',frases:[
    {f:'Análisis fisicoquímicos y sensoriales',d:'medir y probar un alimento para saber si está bien.',a:'Aviso de control de calidad, provincia de Buenos Aires'},
    {f:'Monitoreo de tendencias del mercado',d:'averiguar qué compra y qué busca la gente.',a:'Aviso de marketing, provincia de Buenos Aires'},
    {f:'Análisis de cuentas patrimoniales y de resultados',d:'revisar los números de una empresa para entender cómo le va.',a:'Aviso de ayudante de contador, Salta'}]},
  A:{nota:'En estos avisos aparece muy poco. Con una muestra chica no se puede decir que falte trabajo.',frases:[
    {f:'Coordinación con fotógrafos, diseñadores y creadores de contenido',d:'trabajar con quienes hacen las fotos, los diseños y los videos de una marca.',a:'Aviso de marketing, provincia de Buenos Aires'},
    {f:'iniciativa para proponer juegos',d:'inventar actividades para chicos.',a:'Aviso de cuidado de niños, Misiones'}]},
  S:{frases:[
    {f:'compañía y cuidado personalizado',d:'acompañar a cada persona según lo que necesita.',a:'Aviso de cuidado de personas mayores, Ciudad de Buenos Aires'},
    {f:'Recibir a los pacientes en mostrador y orientarlos',d:'atender a quien llega y explicarle qué tiene que hacer.',a:'Aviso de recepción en un centro de salud, Chaco'},
    {f:'una persona paciente, muy empática',d:'alguien que escucha y entiende cómo se siente el otro.',a:'Aviso de cuidado de niños, Misiones'}]},
  E:{nota:'En estos avisos aparece como vender y coordinar gente, no como crear un negocio propio.',frases:[
    {f:'cumplimiento de los objetivos de venta',d:'llegar a la cantidad de ventas que se propuso el comercio.',a:'Aviso de ventas, provincia de Buenos Aires'},
    {f:'coordinar tareas y distribuir trabajos entre operarios',d:'organizar a un equipo y decidir quién hace qué.',a:'Aviso de jefatura de mantenimiento, Ciudad de Buenos Aires'},
    {f:'Asesoramiento sobre beneficios y promociones vigentes',d:'contarle a un cliente qué ofertas hay y ayudarlo a elegir.',a:'Aviso de estación de servicio, provincia de Buenos Aires'}]},
  C:{frases:[
    {f:'Organización y archivo de documentación',d:'guardar los papeles de forma que se encuentren rápido.',a:'Aviso administrativo, Mendoza'},
    {f:'Carga y actualización de datos en planillas de cálculo',d:'pasar información a Excel y mantenerla al día.',a:'Aviso administrativo, Neuquén'},
    {f:'Control y conteo de mercadería',d:'contar los productos y ver si falta algo.',a:'Aviso de inventario, provincia de Buenos Aires'}]},
};
// Los dos perfiles principales: hasta tres frases del primero y dos del segundo
function enLosAvisos(letras){
  const [a,b]=ordenarPerfiles(letras);
  const de=(k,n)=>({k,nota:AVISOS[k].nota||'',frases:AVISOS[k].frases.slice(0,n)});
  return b.n?[de(a.k,3),de(b.k,2)]:[de(a.k,3)];
}

// Textos que cambian según el momento que eligió la persona antes de empezar.
// No suponen experiencia, rubro ni estudios: la persona no los contó en el test.
const CAMPOS={
  R:'oficios y trabajos técnicos',I:'investigación y datos',A:'arte, diseño y comunicación',
  S:'educación, salud y atención a personas',E:'ventas y proyectos propios',C:'administración y organización'
};
const MOMENTOS={
  definiendo:{
    busca:'Explorando mi camino',
    probar:'Todavía no hace falta que elijas. Probá algo y fijate si te dan ganas de repetirlo.',
    avisos:'No hace falta que busques trabajo ahora. Sirven para conocer qué se hace en cada tarea.',
  },
  cambio:{
    busca:'En busca de un nuevo rumbo',
    probar:'Probá antes de dar el paso.',
    avisos:'Fijate cuáles de estas tareas se parecen al cambio que buscás.',
  },
  horizontes:{
    busca:'Con ganas de sumar proyectos',
    probar:'La idea es sumar algo nuevo sin dejar lo que ya tenés.',
    avisos:'Fijate cuáles de estas tareas podrías hacer en pocas horas o como un proyecto aparte.',
  },
  regreso:{
    busca:'Listo/a para un nuevo comienzo',
    probar:'Empezá por algo chico y mirá cómo te sentís.',
    avisos:'Fijate cuáles de estas tareas te dan ganas. Si alguna va con vos, podés usar esas palabras para presentarte.',
  },
};
const momentoValido=m=>Object.hasOwn(MOMENTOS,m)?m:'definiendo';

// "Cómo presentarte": la persona elige qué competencias tiene, porque el test solo mide intereses.
// Qué competencias van con cada perfil es un criterio nuestro.
const COMPETENCIAS={
  R:['Manejo de herramientas','Reparación y mantenimiento','Resolución de problemas prácticos','Armado y montaje'],
  I:['Análisis de datos','Investigación','Pensamiento crítico','Control de calidad'],
  A:['Creatividad','Diseño','Redacción','Producción de contenido'],
  S:['Atención al público','Escucha','Trabajo en equipo','Enseñanza'],
  E:['Ventas','Coordinación de equipos','Negociación','Iniciativa'],
  C:['Organización','Manejo de planillas','Atención al detalle','Archivo y documentación'],
};
const COMPETENCIAS_MAX=3;
function competenciasParaElegir(letras){
  const [a,b]=ordenarPerfiles(letras);
  return [...COMPETENCIAS[a.k],...(b.n?COMPETENCIAS[b.k].slice(0,2):[])];
}
function unirCompetencias(lista){
  if(!lista.length)return '___';
  const [primera,...resto]=lista,todas=[primera,...resto.map(x=>x[0].toLowerCase()+x.slice(1))];
  if(todas.length===1)return primera;
  const ultima=todas.pop();
  return `${todas.join(', ')} ${/^i/i.test(ultima)?'e':'y'} ${ultima}`;
}
const presentacion=(elegidas,momento)=>`${unirCompetencias(elegidas)} | ${MOMENTOS[momentoValido(momento)].busca}`;

// Ideas de referentes, contadas con nuestras palabras (no son citas textuales) y con enlace a la fuente.
const REFERENTES={
  R:{quien:'Andrés Hatum',que:'Profesor de la Universidad Torcuato Di Tella, Argentina',idea:'Para que te vaya bien en el trabajo no siempre hace falta ir a la universidad. También se necesita gente con conocimiento técnico.',fuente:'Entrevista en La Nación',url:'https://www.lanacion.com.ar/economia/andres-hatum-para-triunfar-en-el-mundo-laboral-no-siempre-es-necesario-ir-a-la-universidad-nid2274825/'},
  I:{quien:'Alejandro Melamed',que:'Consultor en recursos humanos, Argentina',idea:'Vas a tener que estudiar varias veces en la vida. Por eso vale mucho aprender rápido.',fuente:'Entrevista de La Nación, en el sitio de la Universidad de San Andrés',url:'https://www.udesa.edu.ar/noticias/alejandro-melamed-la-revolucion-del-empleo-sera-para-los-que-puedan-adaptarse-una-y-otra-vez'},
  A:{quien:'Herminia Ibarra',que:'Especialista internacional en cambios de carrera',idea:'No hace falta tener todo claro para empezar. Probá con un proyecto chico y mirá qué aprendés de vos.',fuente:'Artículo en su sitio, en inglés',url:'https://herminiaibarra.com/how-to-stay-stuck-in-the-wrong-career/'},
  S:{quien:'Paula Molinari',que:'Fundadora de la consultora Whalecom, Argentina',idea:'El trabajo ideal no es igual para todos. Preguntate qué te gusta hacer, cómo preferís trabajar y para qué.',fuente:'Entrevista en La Nación',url:'https://www.lanacion.com.ar/economia/empleos/paula-molinari-los-jefes-hacen-planes-y-hablan-de-la-gente-pero-no-con-la-gente-nid2048224/'},
  E:{quien:'Dave Ulrich',que:'Referente internacional de recursos humanos, Estados Unidos',idea:'Quien lidera usa lo que hace bien para que los demás también crezcan.',fuente:'Entrevista de Bob Morris, en inglés',url:'https://bobmorris.biz/dave-ulrich-on-accelerating-development-of-high-impact-leaders-one-of-my-most-popular-interviews'},
  C:{quien:'Laszlo Bock',que:'Fue jefe de recursos humanos de Google',idea:'Antes de una entrevista, anotá las preguntas que te pueden hacer. Escribí las respuestas y practicalas en voz alta.',fuente:'Artículo suyo en el sitio del Foro Económico Mundial, en inglés',url:'https://www.weforum.org/stories/business/6-steps-to-succeed-in-every-job-interview/'},
};
// Una más, según el momento
const REFERENTES_MOMENTO={
  definiendo:{quien:'Andrés Hatum',que:'Profesor de la Universidad Torcuato Di Tella, Argentina',idea:'En los primeros diez años de vida profesional conviene probar todo lo que puedas. Eso ayuda a evitar crisis más adelante.',fuente:'Entrevista en el sitio de la Universidad Torcuato Di Tella',url:'https://www.utdt.edu/ver_nota_prensa.php?id_nota_prensa=17062&id_item_menu=6'},
  cambio:{quien:'Herminia Ibarra',que:'Especialista internacional en cambios de carrera',idea:'No hace falta dar un gran salto para saber si algo te gusta. Probalo primero con un curso, un proyecto chico o unas horas de trabajo.',fuente:'Artículo en su sitio, en inglés',url:'https://herminiaibarra.com/how-to-stay-stuck-in-the-wrong-career/'},
  horizontes:{quien:'Lynda Gratton',que:'Profesora de la London Business School, Reino Unido',idea:'Pasá tiempo con gente distinta a vos. Alguien de otra edad o de otro trabajo te puede mostrar un camino que no conocías.',fuente:'Entrevista en un podcast, en inglés',url:'https://awesomeatyourjob.com/020-strategically-spending-your-100-years-with-lynda-gratton/'},
  regreso:{quien:'Martha Alles',que:'Doctora en Administración y autora de libros de recursos humanos',idea:'Saber de un tema es necesario, pero no alcanza. También cuenta cómo trabajás con los demás.',fuente:'Entrevista en Urgente24, de 2026',url:'https://urgente24.com/zona-/martha-alles-y-ser-visto-el-conocimiento-es-necesario-pero-no-suficiente-n635994'},
};
function referentes(letras,momento){
  const m=momentoValido(momento),delMomento=REFERENTES_MOMENTO[m],[a,b]=ordenarPerfiles(letras);
  return [...[a,...(b.n?[b]:[])]
    .filter(x=>x.k!=='C'||m==='cambio'||m==='regreso') // la de Convencional es sobre entrevistas de trabajo
    .map(x=>REFERENTES[x.k]).filter(x=>x.quien!==delMomento.quien),delMomento];
}

// "Para probar antes de decidir": cosas del perfil y, salvo al definir el camino, del momento
const PRUEBAS={
  R:['Arreglá o armá algo en tu casa, de principio a fin.','Pedile a alguien que tenga un oficio que te deje mirar cómo trabaja un día.'],
  I:['Elegí una pregunta que te dé curiosidad y buscá la respuesta en tres fuentes distintas.','Hacé un curso corto y gratis de datos, programación o ciencias.'],
  A:['Hacé algo tuyo en una semana: un dibujo, un video, un texto o una canción.','Mostrale algo que hayas hecho a otra persona y preguntale qué entendió.'],
  S:['Ayudá unas horas en un club, un comedor o una biblioteca de tu zona.','Explicale a alguien un tema que conozcas y fijate si lo disfrutás.'],
  E:['Organizá algo chico, como una rifa, una feria o una salida.','Hablá con alguien que tenga un negocio y preguntale cómo es un día suyo.'],
  C:['Anotá los gastos de tu casa durante un mes y ordenalos en una planilla.','Ofrecete para llevar la lista, los horarios o las cuentas de un grupo.'],
};
const PRUEBAS_MOMENTO={
  cambio:campo=>[`Hablá con alguien que ya trabaje en ${campo} y preguntale qué es lo más difícil.`,'Escribí qué te gustaría mantener y qué te gustaría cambiar.'],
  horizontes:()=>['Reservá dos horas fijas por semana para probarlo. Al mes, decidí si seguís.'],
  regreso:campo=>['Escribí cómo te gustaría que fuera tu próximo trabajo: horarios, lugar y tareas.',`Contales a cinco personas conocidas que te interesa trabajar en ${campo}.`],
};
function paraProbar(letras,momento){
  const m=momentoValido(momento),[a,b]=ordenarPerfiles(letras);
  const delPerfil=b.n?[...PRUEBAS[a.k],PRUEBAS[b.k][0]]:PRUEBAS[a.k];
  if(m==='definiendo')return delPerfil;
  const delMomento=PRUEBAS_MOMENTO[m](CAMPOS[a.k]);
  return [...(m==='horizontes'&&b.n?[PRUEBAS[a.k][0],PRUEBAS[b.k][0]]:delPerfil.slice(0,3-delMomento.length)),...delMomento];
}

// ── ENEAGRAMA: textos fijos de los nueve tipos ──
// Hablan del tipo y no de la persona, salen de las cuatro frases de cada tipo y no los escribe la IA.
// Mismo orden que ENEA_SECTIONS y PROFILES en index.html.
const ENEA_TEXTOS=[
  {desc:'A este tipo le importa que las cosas estén bien hechas.',
   importa:['Hacer las cosas con cuidado.','Ordenar y mejorar lo que no funciona.','Cumplir con lo que se propone.'],
   pensar:['¿Qué cosas querés hacer muy bien y cuáles alcanza con terminar?','¿Cómo te das cuenta de que algo ya está listo?','¿Qué hacés para descansar?']},
  {desc:'A este tipo le importa ayudar y estar cerca de los demás.',
   importa:['Dar una mano cuando alguien la necesita.','Sentir que su ayuda sirve.','Tener en cuenta lo que le pasa a la gente.'],
   pensar:['¿A quién te gusta ayudar y de qué manera?','¿Qué necesitás vos esta semana?','¿A quién le podés pedir una mano?']},
  {desc:'A este tipo le importa ponerse metas y llegar a ellas.',
   importa:['Alcanzar lo que se propone.','Que se note lo que hace.','Buscar otro camino cuando el primero no sale.'],
   pensar:['¿Qué meta es importante para vos, aunque nadie la vea?','¿Qué es para vos que algo salga bien?','¿Con quién te gusta festejar lo que lográs?']},
  {desc:'A este tipo le importa expresar lo que siente y tener un estilo propio.',
   importa:['Decir o mostrar lo que siente.','Hacer las cosas a su manera.','El arte y otras formas de expresarse.'],
   pensar:['¿De qué manera te gusta expresar lo que sentís?','¿Qué cosas te hacen sentir vos?','¿Con quién podés hablar de lo que te pasa?']},
  {desc:'A este tipo le importa entender cómo son las cosas.',
   importa:['Mirar y escuchar antes de hablar.','Aprender a fondo sobre un tema.','Tener tiempo a solas.'],
   pensar:['¿Qué tema te gustaría entender mejor?','¿Cuánto tiempo a solas te hace bien?','¿Con quién te gusta compartir lo que aprendés?']},
  {desc:'A este tipo le importa la confianza y sentir seguridad antes de decidir.',
   importa:['Pensar qué puede pasar antes de actuar.','Contar con gente de confianza.','Decidir con tiempo y con información.'],
   pensar:['¿Qué necesitás saber para decidir con tranquilidad?','¿En quién confiás cuando tenés una duda?','¿Qué decisión tomaste y te dejó conforme?']},
  {desc:'A este tipo le importa probar cosas nuevas y tener opciones.',
   importa:['Pensar ideas nuevas.','Probar cosas distintas.','Cambiar de actividad y no repetir siempre lo mismo.'],
   pensar:['¿Qué idea tuya te gustaría empezar primero?','¿Qué cosa nueva querés probar este mes?','¿Qué actividad te gusta tanto que la repetirías?']},
  {desc:'A este tipo le importa decidir por su cuenta y defender lo que piensa.',
   importa:['Tomar sus propias decisiones.','Decir lo que piensa.','Actuar sin esperar demasiado.'],
   pensar:['¿Qué decisiones querés tomar vos?','¿Qué idea defenderías siempre?','¿Qué opinión distinta de la tuya te gustaría escuchar?']},
  {desc:'A este tipo le importa la tranquilidad y llevarse bien con los demás.',
   importa:['Que haya paz.','Escuchar distintas opiniones.','Darle a cada cosa su tiempo.'],
   pensar:['¿Qué cosas te dan tranquilidad?','¿Qué opinión tuya te gustaría contar más seguido?','¿Qué querés elegir vos esta semana?']},
];

if(typeof module!=='undefined')module.exports={ENEA_TEXTOS,VQUESTIONS,ordenarPerfiles,areaPrincipal,loQueInteresa,enLosAvisos,MOMENTOS,momentoValido,competenciasParaElegir,presentacion,referentes,paraProbar};
