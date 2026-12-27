// "Trabajos y oficios para mirar": lista fija, no la escribe la IA. Revisada el 27/12/2026.
// sin: el Clasificador Nacional de Ocupaciones (CNO, INDEC 2017) los ubica en calificación técnica u operativa,
//   que se alcanza con capacitación o con experiencia equivalente. Las excepciones están anotadas.
// con: tienen actividades reservadas al título, una ley lo exige, o el CNO los ubica en calificación profesional.
// Qué trabajos van con cada perfil es un criterio nuestro.
const TRABAJOS={
  R:{sin:['Electricidad','Carpintería de muebles','Jardinería'],
     con:['Ingeniería civil','Ingeniería agronómica']},      // Res. ME 1254/2018, anexos IV y XXXVII
  I:{sin:['Programación','Soporte técnico de computadoras'], // con tareas de investigar encontramos solo dos
     con:['Bioquímica','Geología']},                         // Res. ME 1254/2018, anexos XVII y XXV
  A:{sin:['Fotografía','Diseño gráfico','Costura y confección'],
     con:['Arquitectura','Traducción']},                     // Res. ME 1254/2018, anexo XXII; CNO, calificación profesional
  S:{sin:['Cuidado de personas mayores','Cuidado de niños y niñas','Clases particulares'], // los dos primeros: Ley 26.844, arts. 2 y 3
     con:['Enfermería','Psicología']},                       // Ley 24.004, art. 5; Res. ME 1254/2018, anexo XXXIII
  E:{sin:['Organización de eventos','Venta telefónica','Comercio propio'],
     con:['Abogacía','Administración de empresas']},         // CNO, calificación profesional; Ley 20.488, art. 14
  C:{sin:['Secretaría administrativa','Atención de caja','Carga de datos'],
     con:['Contaduría pública','Escribanía']},               // Ley 20.488, art. 13; Ley 12.990, art. 1
};
// Los trabajos de los dos perfiles que más se marcaron. Si todo fue a un solo perfil, solo los de ese.
function trabajosParaMirar(letras){
  const claves=ordenarPerfiles(letras).slice(0,2).filter(p=>p.n).map(p=>p.k);
  const juntar=tipo=>claves.flatMap(k=>TRABAJOS[k][tipo]);
  return {sin:juntar('sin'),con:juntar('con')};
}
