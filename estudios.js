// "Qué podés estudiar": lista fija, no la escribe la IA. Leída en las páginas oficiales el 26 y 27/12/2026.
// Revisar una vez por año: las carreras, los años y las inscripciones cambian.
// Las áreas disciplinares son las de la Secretaría de Políticas Universitarias (Síntesis 2021-2022).
// Qué áreas y carreras van con cada perfil es un criterio nuestro.
const ESTUDIOS_REVISADO='diciembre de 2026';
const UNNE='https://www.unne.edu.ar/estudiar/facultades/ofertas-academicas-de-grado/';
const LUGARES={
  unneC:{n:'UNNE, Corrientes',url:UNNE},
  unneR:{n:'UNNE, Resistencia',url:UNNE},
  unneL:{n:'UNNE, Paso de los Libres',url:UNNE},
  unneZ:{n:'UNNE, Curuzú Cuatiá',url:UNNE},
  uncaus:{n:'UNCAUS, Sáenz Peña',url:'https://uncaus.edu.ar/carreras'},
  utn:{n:'UTN, Resistencia',url:'https://www.frre.utn.edu.ar/carreras/Carreras_de_Grado/'},
  utnT:{n:'UTN, Resistencia',url:'https://www.frre.utn.edu.ar/carreras/Tecnicaturas/'},
  unamH:{n:'UNaM, Posadas',url:'https://ingreso.fhycs.unam.edu.ar/'},
  unamE:{n:'UNaM, Posadas',url:'https://www.fce.unam.edu.ar/ingresantes/'},
  unamQ:{n:'UNaM, Posadas',url:'https://www.fceqyn.unam.edu.ar/ingreso/'},
  unamA:{n:'UNaM, Apóstoles',url:'https://www.fceqyn.unam.edu.ar/ingreso/'},
  unamD:{n:'UNaM, Oberá',url:'https://www.fayd.unam.edu.ar/carreras'},
  unamI:{n:'UNaM, Oberá',url:'https://www.fio.unam.edu.ar/index.php?option=com_sppagebuilder&view=page&id=12&Itemid=556'},
  unamF:{n:'UNaM, Eldorado',url:'https://www.fcf.unam.edu.ar/la-facultad/secretarias/academica/carreras/'},
  unamG:{n:'UNaM, San Pedro',url:'https://www.fcf.unam.edu.ar/carreras/tecnico-universitario-guardaparques/'},
  unaf:{n:'UNaF, Formosa',url:'https://frn.unf.edu.ar/'},
};
// Cada carrera: [nombre, [lugar, años], [lugar, años]…]. Sin años: la página oficial no los mostraba.
// tec: palabra que da resultados en el catálogo nacional de tecnicaturas, probada el 27/12/2026 en 9 provincias.
// u: carreras universitarias. t: tecnicaturas y profesorados.
const ESTUDIOS={
  R:{areas:[
    {n:'Ingeniería',tec:'mantenimiento',rama:'Ciencias Aplicadas',
     u:[['Ingeniería Civil',['unneR','5'],['unamI','5'],['unaf','5']],['Ingeniería Electromecánica',['unneR','5'],['utn','5'],['unamI','5']],['Ingeniería Mecánica',['unneR','5']],['Ingeniería Eléctrica',['unneC','5']]],
     t:[['Tecnicatura en Mecatrónica',['utnT','2½']],['Tecnicatura en Operaciones y Mantenimiento de Redes Eléctricas',['utnT','2½']]]},
    {n:'Ciencias Agropecuarias',tec:'agro',rama:'Ciencias Aplicadas',
     u:[['Ingeniería Agronómica',['unneC','5'],['uncaus','5']],['Ingeniería Forestal',['unamF','5'],['unaf','5']],['Ingeniería Zootecnista',['uncaus','5'],['unaf']]],
     t:[['Tecnicatura en Mecanización Agraria',['unneC','3']],['Tecnicatura en Apicultura',['unneC','3']],['Tecnicatura de Guardaparque',['unamG','2½']]]},
   ],cursos:['Electricidad domiciliaria','Soldadura','Carpintería','Mecánica de motos','Reparación de equipos de refrigeración']},
  I:{areas:[
    {n:'Informática',tec:'software',rama:'Ciencias Aplicadas',
     u:[['Licenciatura en Sistemas de Información',['unneC','5'],['unamA','5']],['Ingeniería en Sistemas',['uncaus','5'],['utn','5']],['Ingeniería en Computación',['unamI','5']]],
     t:[['Tecnicatura en Programación',['utnT','2']],['Analista Programador',['unneC','3']],['Analista en Sistemas de Computación',['unamA','3']]]},
    {n:'Biología, Física, Química y Matemática',guia:[['Ciencias Básicas','Biología','Física','Matemática','Química']],tec:'laboratorio',rama:'Ciencias Básicas',
     u:[['Licenciatura en Ciencias Biológicas',['unneC','5']],['Licenciatura en Genética',['unamQ','5']],['Licenciatura en Ciencias Químicas',['unneC','5']],['Licenciatura en Ciencias Físicas',['unneC','5']],['Licenciatura en Matemática',['unneC','5']]],
     t:[['Profesorado en Matemática',['unneC','4'],['uncaus','4'],['unamQ','4']],['Profesorado en Biología',['unneC','4'],['unamQ','4']],['Profesorado en Física',['unneC','4'],['unamQ','4']]]},
    {n:'Bioquímica y Farmacia',tec:'laboratorio',rama:'Ciencias Aplicadas',
     u:[['Bioquímica',['unneC','6'],['unamQ','5½']],['Farmacia',['uncaus','5'],['unamQ','5']]],
     t:[['Tecnicatura en Microbiología',['unamQ','2']]]},
   ],cursos:['Programación','Dibujo por computadora (CAD)','Armado y reparación de PC']},
  A:{areas:[
    {n:'Arquitectura y Diseño',tec:'diseño',rama:'Ciencias Aplicadas',
     u:[['Arquitectura',['unneR','6'],['unamD','5']],['Diseño Gráfico',['unneR','4'],['unamD','4']],['Diseño Industrial',['unneR','5'],['unamD','5']]],
     t:[['Tecnicatura en Diseño de Imagen, Sonido y Multimedia',['unneR','3']]]},
    {n:'Artes',rama:'Ciencias Humanas',
     u:[['Licenciatura en Artes Combinadas',['unneR','4']],['Licenciatura en Artes Plásticas',['unamD','5']]],
     t:[['Tecnicatura en Medios Audiovisuales y Fotografía',['unamD','3']],['Tecnología Cerámica',['unamD','3']],['Profesorado en Artes Plásticas',['unamD','4']]]},
    {n:'Letras e Idiomas',rama:'Ciencias Humanas',
     u:[['Licenciatura en Letras',['unneR','5'],['unamH','5']]],
     t:[['Profesorado en Letras',['unneR','5'],['unamH','5']],['Profesorado en Portugués',['unamH','4']]]},
   ],cursos:['Confección de ropa a medida','Peluquería','Maquillaje','Diseño de páginas web']},
  S:{areas:[
    {n:'Educación',rama:'Ciencias Humanas',
     u:[['Licenciatura en Ciencias de la Educación',['unneR','5']],['Licenciatura en Educación Inicial',['unneR','5']]],
     t:[['Profesorado en Educación Inicial',['unneR','5']],['Profesorado en Educación Especial',['unamH','4']],['Profesorado en Ciencias de la Educación',['unneR','5'],['unamH','4']]]},
    {n:'Medicina y otras carreras de salud',guia:[['Ciencias de la Salud','Medicina','Odontología','Paramédicas y Auxiliares de la Medicina']],tec:'enfermería',rama:'Ciencias de la Salud',
     u:[['Licenciatura en Enfermería',['unneC','5']],['Licenciatura en Kinesiología y Fisiatría',['unneC','5']],['Licenciatura en Nutrición',['uncaus','5']],['Medicina',['unneC','6'],['uncaus','6']],['Odontología',['unneC','5']]],
     t:[['Óptico Técnico Contactólogo',['uncaus','3']]]},
    {n:'Psicología y Servicio Social',guia:[['Ciencias Humanas','Psicología'],['Ciencias Sociales','Sociología, Antropología y Servicio Social']],tec:'social',rama:'Ciencias Humanas y Ciencias Sociales',
     u:[['Licenciatura en Psicología',['uncaus','5']],['Licenciatura en Trabajo Social',['unamH','5']]],
     t:[]},
   ],cursos:['Cuidado de personas mayores','Peluquería']},
  E:{areas:[
    {n:'Economía y Administración',tec:'administración',rama:'Ciencias Sociales',
     u:[['Licenciatura en Administración',['unneR','5'],['uncaus','5'],['unamE','5']],['Licenciatura en Marketing',['unamE','4']],['Licenciatura en Comercio Exterior',['unneL','5']],['Licenciatura en Turismo',['unneC','5'],['unamH','5']]],
     t:[['Tecnicatura en Administración de Empresas',['unneZ','2½']],['Tecnicatura en Logística',['utnT','2½']],['Tecnicatura en Agronegocios',['unaf','2']],['Tecnicatura en Turismo',['unneC','3']]]},
    {n:'Derecho',rama:'Ciencias Sociales',
     u:[['Abogacía',['unneC','6']]],
     t:[['Martillero Público y Corredor de Comercio',['unneC','2']]]},
    {n:'Ciencias de la Información y la Comunicación',guia:[['Ciencias Sociales','Ciencias de la Información y de la Comunicación']],tec:'comunicación',rama:'Ciencias Sociales',
     u:[['Licenciatura en Comunicación Social',['unneC','4'],['unamH','5']]],
     t:[['Tecnicatura en Periodismo',['unneC','3']],['Tecnicatura en Comunicación Social',['unamH','3']]]},
   ],cursos:['Emprendimientos y negocios','Redes sociales y marketing digital','Organización de eventos','Cocina y pastelería']},
  C:{areas:[
    {n:'Economía y Administración',tec:'administración',rama:'Ciencias Sociales',
     u:[['Contador Público',['unneR','5'],['uncaus','5'],['unamE','5']],['Licenciatura en Relaciones Laborales',['unneC','5']]],
     t:[['Tecnicatura Administrativo Contable',['unamE','3']],['Tecnicatura en Administración Pública',['unamE','3']],['Secretariado Ejecutivo',['unamE','2½']],['Analista en Relaciones Laborales',['unneC','2½']]]},
    {n:'Ciencias de la Información y la Comunicación',guia:[['Ciencias Sociales','Ciencias de la Información y de la Comunicación']],tec:'bibliotecología',rama:'Ciencias Sociales',
     u:[['Licenciatura en Ciencias de la Información (archivos o bibliotecas)',['unneR','5']],['Licenciatura en Bibliotecología',['unamH','4']]],
     t:[['Archivista',['unneR','3']],['Bibliotecario',['unneR','3']],['Bibliotecología',['unamH','3']]]},
    {n:'Estadística',tec:'datos',rama:'Ciencias Aplicadas',
     u:[['Licenciatura en Tratamiento y Análisis de Datos',['unamH','5']]],
     t:[]},
   ],cursos:['Informática para administración','Auxiliar contable','Auxiliar de banco']},
};
// Para todo el país. En la Guía se elige provincia, área (rama) y disciplina: son los nombres de sus listas.
const NEA=['Corrientes','Chaco','Misiones','Formosa'];
const GUIA_URL='https://guiadecarreras.siu.edu.ar/carreras_de_pregrado_y_grado.php';
const TECNICATURAS_URL='https://catalogo-inet.educacion.gob.ar/titulos-nivel-superior-tecnico';
const CURSOS_URL='https://formando.capitalhumano.gob.ar/capacitacionlaboral/';
// Todas las áreas del perfil principal y la primera del segundo.
// Para quien suma algo nuevo o vuelve al mercado, primero lo más corto.
function queEstudiar(letras,momento){
  const [a,b]=ordenarPerfiles(letras),otros=perfilesParaMostrar(letras).slice(1),cortoPrimero=['horizontes','regreso'].includes(momentoValido(momento));
  const areas=[...ESTUDIOS[a.k].areas];
  otros.forEach(p=>{const otra=ESTUDIOS[p.k].areas[0];if(!areas.some(x=>x.n===otra.n))areas.push(otra);});
  const largo=x=>Math.min(...x.slice(1).map(([,años])=>años?parseFloat(años.replace('½','.5')):9));
  const orden=l=>cortoPrimero?[...l].sort((x,y)=>largo(x)-largo(y)):l;
  return {cortoPrimero,cursos:[...new Set([...ESTUDIOS[a.k].cursos,...(b.n?ESTUDIOS[b.k].cursos.slice(0,2):[])])].map((x,i)=>i?x[0].toLowerCase()+x.slice(1):x),
    areas:areas.map(x=>{
      const grupos=[{titulo:'Carreras universitarias en el NEA',carreras:orden(x.u)},{titulo:'Tecnicaturas y profesorados en el NEA',carreras:orden(x.t)}].filter(g=>g.carreras.length);
      return {n:x.n,rama:x.rama,tec:x.tec,guia:x.guia||[[x.rama,x.n]],grupos:cortoPrimero?grupos.reverse():grupos};
    })};
}
if(typeof module!=='undefined')module.exports={NEA,LUGARES,ESTUDIOS,ESTUDIOS_REVISADO,GUIA_URL,TECNICATURAS_URL,CURSOS_URL};
