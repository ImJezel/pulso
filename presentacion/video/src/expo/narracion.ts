/* ============================================================================
   Narración de la exposición en video (~15 minutos)
   ----------------------------------------------------------------------------
   Fuente única: de aquí salen los subtítulos-teleprompter, la duración de cada
   escena y el guion PDF. La duración se calcula con un ritmo pausado de
   2,1 palabras por segundo, más una pausa al final de cada sección.
   ========================================================================== */

export type Voz = 'Jezel' | 'Rebeca' | 'Ambos'

export type Visual =
  | { tipo: 'portada' }
  | { tipo: 'diapo'; kicker: string; titulo: string; puntos: string[]; oscuro?: boolean }
  | { tipo: 'capas' }
  | { tipo: 'arbol' }
  | { tipo: 'codigo'; fragmento: string; foco: [number, number][] }
  | { tipo: 'demo'; clip: string; paso: number; dispositivo?: 'telefono' | 'laptop' }
  | { tipo: 'pruebas' }
  | { tipo: 'cierre' }

export interface Seccion {
  id: string
  bloque: string
  voz: Voz
  texto: string
  visual: Visual
}

export const PALABRAS_POR_SEGUNDO = 2.1
export const PAUSA_SECCION = 2.5

export const SECCIONES: Seccion[] = [
  {
    id: 'portada', bloque: 'Introducción', voz: 'Jezel', visual: { tipo: 'portada' },
    texto: 'Hola. Somos Jezel Pujols y Rebeca Astacio, de Programación III, y este es Pulso: una aplicación web para llevar el control del tratamiento de la hipertensión y la diabetes. En los próximos minutos les vamos a contar qué problema resuelve, con qué la construimos y cómo funciona por dentro. Después la veremos funcionando y les mostraremos los resultados de las pruebas.',
  },
  {
    id: 'problema', bloque: 'Introducción', voz: 'Rebeca',
    visual: { tipo: 'diapo', kicker: 'El problema', titulo: 'La libreta de papel no alcanza', puntos: ['Entre 2 y 5 medicamentos al día, a horas distintas', 'La libreta se pierde, se moja y nunca anota lo olvidado', 'Doña Altagracia, 63: no olvidar la pastilla de la mañana', 'Ramón, 51: anotar su glucosa en segundos', 'Yaneiris, 34: saber si su mamá cumple el tratamiento'] },
    texto: 'Empecemos por el problema. En República Dominicana, muchas personas con hipertensión o diabetes toman entre dos y cinco medicamentos al día, en horarios distintos, y se miden la presión o la glucosa varias veces por semana. Todo eso lo anotan en una libreta de papel que llevan a la consulta cada tres meses. Esa libreta se pierde, se moja y, lo más grave, nunca registra lo que no pasó: nadie anota la pastilla que se le olvidó. Así, el médico termina decidiendo con información incompleta. Diseñamos Pulso pensando en tres personas. Doña Altagracia, de sesenta y tres años, hipertensa y con la vista cansada, que necesita no olvidar la pastilla de la mañana. Ramón, de cincuenta y uno, diabético y chofer, que necesita anotar su glucosa en segundos. Por último, Yaneiris, de treinta y cuatro, que cuida a su mamá desde otra provincia y quiere saber si está cumpliendo el tratamiento.',
  },
  {
    id: 'objetivos', bloque: 'Introducción', voz: 'Rebeca',
    visual: { tipo: 'diapo', kicker: 'Objetivos', titulo: 'Qué nos propusimos', puntos: ['Registrar cada dosis en dos toques, y poder deshacerla', 'Comparar cada medición con el rango del médico', 'Base de datos segura, separada por paciente', 'Funcionar sin internet y ser accesible', 'Comprobarlo con pruebas automáticas'] },
    texto: 'Nuestro objetivo general fue desarrollar una aplicación web que reemplace esa libreta. Que recuerde y registre las dosis, que guarde los signos vitales comparándolos con el rango del médico, y que genere un informe para llevar a la consulta. Para lograrlo nos pusimos cinco objetivos específicos. Registrar cada dosis en dos toques y poder deshacerla. Comparar cada medición con el rango del médico, sin diagnosticar nunca. Guardar los datos en una base de datos segura, separada por paciente. Funcionar sin internet y ser accesible. Y comprobar todo con pruebas automáticas.',
  },
  {
    id: 'tecnologias', bloque: 'Tecnologías', voz: 'Jezel',
    visual: { tipo: 'diapo', kicker: 'Tecnologías utilizadas', titulo: 'Con qué lo construimos', puntos: ['React 19 + TypeScript', 'Vite · aplicación web progresiva (PWA)', 'Tailwind CSS con los colores de Pulso', 'Supabase: PostgreSQL, cuentas y RLS', 'Vitest + Testing Library', 'Git y GitHub'], oscuro: true },
    texto: 'Ahora, las tecnologías. La interfaz está hecha con React diecinueve y TypeScript. TypeScript nos obliga a declarar la forma exacta de cada dato, y eso evita errores en información de salud. Usamos Vite para el desarrollo y para generar una aplicación web progresiva, que se instala en el teléfono como cualquier aplicación y funciona sin conexión. Los estilos están hechos con Tailwind y con los colores propios de Pulso. Para la base de datos elegimos Supabase, que nos da PostgreSQL, cuentas de usuario y seguridad a nivel de fila, sin tener que mantener un servidor propio. Las pruebas las escribimos con Vitest y Testing Library, y todo el código está en GitHub, con su historial de cambios.',
  },
  {
    id: 'arquitectura', bloque: 'Tecnologías', voz: 'Jezel', visual: { tipo: 'capas' },
    texto: 'La arquitectura es un monolito del lado del cliente, organizado en cuatro capas. Arriba están las pantallas, hechas con React. Debajo, el estado global de React, que también maneja el botón de deshacer y la sesión del usuario. Luego, la lógica: funciones puras que calculan los rangos, la adherencia, las fechas y las validaciones, y que se pueden probar sin internet. Y abajo, la capa de datos, con una copia local para trabajar sin conexión y la sincronización con Supabase. Lo importante de este diseño es que las pantallas no saben que existe una base de datos. Por eso pudimos conectar Supabase sin reescribir ninguna pantalla.',
  },
  {
    id: 'estructura', bloque: 'Tecnologías', voz: 'Rebeca', visual: { tipo: 'arbol' },
    texto: 'Así está organizado el repositorio. En la carpeta supabase está el esquema de la base de datos, escrito como migraciones de SQL. En la carpeta del código fuente están las pantallas, los componentes reutilizables, el estado y la lógica. En la carpeta de pruebas están las unitarias y las de integración. Y en la de utilidades, las herramientas que usamos para tomar capturas y auditar la accesibilidad. Además, la guía del proyecto explica cómo instalarlo y ejecutarlo paso a paso.',
  },
  {
    id: 'codigo-bd', bloque: 'Código', voz: 'Jezel', visual: { tipo: 'codigo', fragmento: 'bd', foco: [[1, 11], [1, 11], [2, 3], [10, 10], [17, 21], [13, 21], [22, 22], [17, 22], [17, 22]] },
    texto: 'Veamos algo de código. Esta es la migración de la base de datos. Cada tabla tiene una columna con el identificador del usuario en Supabase, y la clave primaria es compuesta: el usuario más el identificador del registro, para que nunca choquen entre cuentas. Lo más importante es esta política de seguridad a nivel de fila. Se aplica a las nueve tablas y dice que una fila solo se puede leer o escribir si ese identificador corresponde al usuario que hace la consulta. Además, al rol anónimo se le quitan todos los permisos. Esto significa que la seguridad no depende del código del navegador: aunque alguien lo modifique, la base de datos no le entrega los datos de otro paciente.',
  },
  {
    id: 'codigo-cambios', bloque: 'Código', voz: 'Jezel', visual: { tipo: 'codigo', fragmento: 'cambios', foco: [[10, 10], [10, 10], [1, 8], [12, 21], [16, 16], [1, 21]] },
    texto: 'Este es el corazón de la sincronización: la función que calcula los cambios. Primero, la función diferencia compara dos listas por su identificador y devuelve qué hay que guardar y qué hay que borrar. Después, esta función recibe lo último que el servidor confirmó y el estado actual, y aplica esa comparación a cada colección. Así, si el paciente marca una dosis, al servidor viaja solo esa dosis, y no toda su información. Como es una función pura, la probamos sin internet, con dieciocho pruebas.',
  },
  {
    id: 'codigo-sync', bloque: 'Código', voz: 'Rebeca', visual: { tipo: 'codigo', fragmento: 'sync', foco: [[1, 23], [11, 20], [3, 5], [14, 15], [19, 20], [19, 20]] },
    texto: 'Y así se usa. La lógica de sincronización guarda la copia que el servidor confirmó y, cuatrocientos milisegundos después de cada cambio, envía la diferencia. Si mientras se envía llega otro cambio, se marca para repetir, así nunca hay dos envíos a la vez. Si no hay internet, la copia confirmada no avanza, entonces en el siguiente intento se envía todo lo pendiente. Además, al abrir la aplicación primero se sube lo pendiente y después se descarga lo del servidor. En el orden contrario, lo del servidor sobrescribiría lo que la persona hizo sin conexión.',
  },
  {
    id: 'codigo-rangos', bloque: 'Código', voz: 'Rebeca', visual: { tipo: 'codigo', fragmento: 'rangos', foco: [[1, 12], [1, 8], [3, 3], [5, 5], [5, 7], [10, 11], [11, 11], [11, 11]] },
    texto: 'Ahora, la regla clínica. La función que clasifica cada medición la compara con el rango del médico. Si está adentro, queda en rango. Hasta un diez por ciento afuera, marca atención. Y más allá, fuera de rango. Además, empieza con una regla muy importante: si el perfil no tiene rangos, devuelve sin referencia y la aplicación no colorea nada. Pulso nunca inventa un rango normal, porque eso sería dar una opinión médica.',
  },
  {
    id: 'codigo-prueba', bloque: 'Código', voz: 'Jezel', visual: { tipo: 'codigo', fragmento: 'prueba', foco: [[1, 1], [1, 2], [4, 7], [9, 10], [15, 17], [1, 18]] },
    texto: 'Y esta es una de nuestras pruebas de integración, la que más nos importa. Se conecta a la base de datos real con dos usuarios de prueba. El usuario B intenta leer las mediciones sin filtro y con el identificador del usuario A, y en los dos casos recibe una lista vacía. Luego intenta escribir sobre el perfil de A, y la base de datos lo rechaza. Al final comprobamos que los datos de A siguen intactos. Esta prueba demuestra que la seguridad funciona de verdad.',
  },
  {
    id: 'demo-entrar', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'x-entrar', paso: 0 },
    texto: 'Ahora veamos Pulso funcionando. Esta es la pantalla para entrar. La persona escribe su correo y su contraseña, y puede marcar la opción mostrar contraseña para revisar lo que escribió. Si es su primera vez, con un toque cambia a crear una cuenta nueva.',
  },
  {
    id: 'demo-bienvenida', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'x-bienvenida', paso: 1 },
    texto: 'La primera vez, Pulso pide tres cosas, una por pantalla. El nombre. Las condiciones que tiene. Y, en el tercer paso, los rangos que le dio su médico. Si no los sabe, los puede dejar en blanco y ponerlos después.',
  },
  {
    id: 'demo-hoy', bloque: 'Demostración', voz: 'Jezel', visual: { tipo: 'demo', clip: 'x-hoy', paso: 2 },
    texto: 'Esta es la pantalla Hoy, la que más se usa. Arriba está la cinta del día: cada punto es una dosis. Verde es tomada y vacío es pendiente. Debajo están las dosis, con dos botones grandes. La persona toca Tomé, y si se equivocó, tiene ocho segundos para deshacerlo.',
  },
  {
    id: 'demo-registrar', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'registrar', paso: 3 },
    texto: 'Registrar una medición toma tres toques. Elegimos glucosa, escribimos el valor, indicamos si fue en ayunas o después de comer, y guardamos. Pulso dice con palabras si el valor está dentro del rango del médico.',
  },
  {
    id: 'demo-medicamento', bloque: 'Demostración', voz: 'Jezel', visual: { tipo: 'demo', clip: 'medicamento', paso: 4 },
    texto: 'Agregar un medicamento también es sencillo: el nombre, la dosis tal como aparece en la caja, y las horas en que toca. Al guardar, la dosis aparece de inmediato en la pantalla Hoy.',
  },
  {
    id: 'demo-historial', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'x-historial', paso: 5 },
    texto: 'En el historial se elige el tipo de medición y el período. La franja verde del gráfico es el rango del médico: de un vistazo se ve si la presión o la glucosa han subido o bajado. Debajo hay un resumen con el promedio, el valor más alto y el más bajo.',
  },
  {
    id: 'demo-citas', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'x-citas', paso: 6 },
    texto: 'En citas se anotan las consultas: el médico, la especialidad, la fecha y el lugar. Con agregar al calendario, la cita pasa al calendario del teléfono.',
  },
  {
    id: 'demo-informe', bloque: 'Demostración', voz: 'Jezel', visual: { tipo: 'demo', clip: 'x-informe', paso: 7 },
    texto: 'Y este es el informe para el médico: los datos del paciente, sus medicamentos, la adherencia y todas las mediciones del período. Se imprime o se guarda en PDF, para enviarlo por WhatsApp o llevarlo a la consulta.',
  },
  {
    id: 'demo-accesible', bloque: 'Demostración', voz: 'Rebeca', visual: { tipo: 'demo', clip: 'x-accesible', paso: 8 },
    texto: 'En ajustes, la persona puede agrandar el texto o activar el alto contraste, y toda la aplicación cambia al instante. Pensamos en Doña Altagracia, que tiene la vista cansada.',
  },
  {
    id: 'demo-laptop', bloque: 'Demostración', voz: 'Jezel', visual: { tipo: 'demo', clip: 'laptop', paso: 9, dispositivo: 'laptop' },
    texto: 'Y como es una aplicación web, funciona igual en la computadora, con la misma cuenta y los mismos datos.',
  },
  {
    id: 'pruebas', bloque: 'Pruebas', voz: 'Jezel', visual: { tipo: 'pruebas' },
    texto: 'Pasemos a los resultados de las pruebas. Al lanzar las pruebas automáticas se ejecutan ochenta y cuatro pruebas unitarias en siete archivos: rangos, adherencia, fechas, almacenamiento, la capa remota, la sincronización y las validaciones. Todas pasan. Además tenemos seis pruebas de integración que se conectan a la base de datos real, y también pasan. Las pruebas encontraron errores reales. Por ejemplo, la edad se calculaba con un año de menos el día del cumpleaños. Y usando la misma cuenta en dos teléfonos, uno podía quedarse bloqueado. Los corregimos y dejamos pruebas para que no vuelvan a pasar.',
  },
  {
    id: 'conclusiones', bloque: 'Cierre', voz: 'Rebeca',
    visual: { tipo: 'diapo', kicker: 'Conclusiones', titulo: 'Lo que logramos y aprendimos', puntos: ['Funciona de verdad: cinco módulos con base de datos real', 'Pensado para quien lo usa, sin consejos médicos', 'La seguridad va en la base de datos', 'Las pruebas encontraron errores que no veíamos'] },
    texto: 'En conclusión, construimos una aplicación que funciona de verdad, con cinco módulos conectados a una base de datos real. La pensamos para quien la usa: con botones grandes, lenguaje claro y sin dar consejos médicos. Aprendimos que la seguridad debe estar en la base de datos, y no solo en el código. Y que las pruebas no son un trámite: encontraron errores que nosotros no veíamos usando la aplicación.',
  },
  {
    id: 'mejoras', bloque: 'Cierre', voz: 'Rebeca',
    visual: { tipo: 'diapo', kicker: 'Mejoras futuras', titulo: 'Lo que haríamos con más tiempo', puntos: ['Recuperar la contraseña por correo', 'Notificaciones a la hora de cada dosis', 'Una cuenta para la cuidadora', 'Conectar tensiómetros y glucómetros', 'Probar con pacientes reales'], oscuro: true },
    texto: 'Con más tiempo, agregaríamos la recuperación de la contraseña por correo y notificaciones a la hora de cada dosis. También una cuenta para que la cuidadora vea el resumen de su familiar, la conexión con tensiómetros y glucómetros, y, sobre todo, probaríamos la aplicación con pacientes reales.',
  },
  {
    id: 'cierre', bloque: 'Cierre', voz: 'Ambos', visual: { tipo: 'cierre' },
    texto: 'Gracias por su atención. Somos Jezel Pujols y Rebeca Astacio, y esto fue Pulso: tu libreta de salud, siempre contigo.',
  },
]

const palabras = (t: string) => t.split(/\s+/).filter(Boolean).length

/** Segundos que dura cada sección leída con calma. */
export const duracionSegundos = (s: Seccion) => Math.ceil(palabras(s.texto) / PALABRAS_POR_SEGUNDO + PAUSA_SECCION)

/** foco: un rango de líneas (desde, hasta) por cada frase de la narración. */
/** Frases de una sección con el segundo (relativo) en que empieza cada una. */
export function frases(s: Seccion): { texto: string; desde: number; hasta: number }[] {
  const partes = s.texto.match(/[^.!?:]+[.!?:]+/g)?.map((x) => x.trim()) ?? [s.texto]
  let t = 0.6
  return partes.map((texto) => {
    const d = palabras(texto) / PALABRAS_POR_SEGUNDO
    const r = { texto, desde: t, hasta: t + d }
    t += d
    return r
  })
}
