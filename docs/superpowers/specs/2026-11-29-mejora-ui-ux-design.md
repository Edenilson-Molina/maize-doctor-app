# Plan de mejora de UI/UX de DoctorMaíz

## Intención

La app está dirigida a agricultores que pueden leer poco y no manejar términos como "marco guía", "30 cm" o "confianza". Deben poder tomar la foto, entender el resultado y saber qué hacer sin ayuda.

## Objetivos

- La app no afirma nada que no sea cierto.
- Cada paso se entiende con imagen e icono, y el texto lo refuerza.
- Un solo vocabulario, en lenguaje cotidiano, tratando de "usted".
- Todo se lee y se toca bien a pleno sol y con las manos sucias.

## No objetivos

- Reorganizar la navegación o cambiar la estructura de las pantallas.
- Quitar clima, mapa, aportes, historial o cuenta.
- Cambiar el modelo, el preprocesamiento, el recorte o el detector de imágenes no reconocidas.
- Agregar audio, otros idiomas o un tutorial de varias pantallas.

## Anti-objetivos

- Simplificar tanto que el diagnóstico parezca seguro cuando no lo es.
- Dar una recomendación de producto o dosis sin respaldo agronómico.
- Que las fotos de ejemplo induzcan a confirmar una enfermedad equivocada.

## Restricciones

- Todo funciona sin internet, por lo que las fotos de referencia van dentro del APK.
- Se conserva la paleta actual.
- Hay pruebas que buscan textos y `accessibilityLabel`, y se actualizan junto con cada cambio.
- El manual de usuario y sus capturas quedan desactualizados y se rehacen al final.

## Enfoques considerados

| Enfoque | Qué implica | Costo y beneficio | Decisión |
|---|---|---|---|
| A. Pulir lo actual | Mismas pantallas con lenguaje sencillo, fotos y correcciones | Rápido y de poco riesgo, pero Inicio sigue cargado | Elegido |
| B. Rediseñar alrededor de foto, resultado y acción | Inicio simple, galería de enfermedades y resto en segundo plano | Más claro, con más trabajo y riesgo | Descartado por ahora |
| C. Versión mínima | Solo escanear, resultado, guía e historial | Lo más simple, pero pierde funciones | Descartado |

## Fase 1. Que todo lo que se muestra sea cierto

| # | Hoy | Cambio |
|---|---|---|
| 1.1 | El mapa de Inicio pinta puntos inventados cuando no hay escaneos con GPS | Mostrar el estado vacío que ya existe |
| 1.2 | "Campo Norte, Sector B" es un texto fijo | Quitarlo |
| 1.3 | "Recuperar contraseña" dice que envía instrucciones y no envía nada | Ocultar el enlace hasta que exista la función |
| 1.4 | "Un agrónomo humano revisará la imagen y enviará un veredicto final" | "Su aviso queda guardado y nos ayuda a mejorar la app" |
| 1.5 | "Tu contribución será validada por expertos agrónomos" | "Gracias. Su foto ayuda a mejorar la app" |
| 1.6 | "Sistema en línea" es fijo | Quitarlo, junto con el lema y el "© 2024" del inicio de sesión |
| 1.7 | "Imágenes Validadas" muestra el total de escaneos | "Fotos analizadas" |
| 1.8 | "Ver todo" no hace nada | Que abra el Historial |
| 1.9 | La versión se muestra fija como "v1.0.0 (Dev)" y "Agri-Precision Engine" | Mostrar la versión real instalada y quitar la segunda línea |
| 1.10 | Las recomendaciones indican fungicida químico y la guía de avance, biofungicida | Una sola fuente de "Qué hacer", tomada de la guía de avance y validada por un agrónomo |

## Fase 2. Lenguaje

### Reglas

- Frases cortas, una idea por frase y el verbo al inicio de cada acción.
- Trato de "usted" en toda la app.
- Tildes y eñes correctas en todos los textos.
- El nombre científico y las escalas de severidad quedan dentro de "Más información", cerrado por defecto.

### Glosario

| Hoy | Propuesto |
|---|---|
| Iniciar Nuevo Escaneo | Revisar una hoja |
| Escanear / escaneo | Revisar / revisión |
| Detección de plagas y enfermedades asistida por IA | Tome una foto y sepa qué tiene su maíz |
| Llene el marco guía con la hoja | Acérquese hasta que la hoja llene la pantalla |
| Acérquese a 20–30 cm | Acérquese hasta que la hoja llene la pantalla |
| Confianza 96 % | Muy seguro / Más o menos seguro / Poco seguro |
| Diagnóstico | Lo que tiene su hoja |
| Prioridad Alta / Atención | Actúe pronto / Vigile |
| Galería | Mis fotos |
| ¡Sé parte de la Ciencia! / Dataset Nacional | Ayúdenos con sus fotos |
| Metadata Requerida / Etiqueta de Diagnóstico | ¿Qué tiene la hoja? |
| Enviar Retroalimentación / falso positivo | Avisar que no es correcto |
| Sincronizar / aportes sin sincronizar | Enviar / envíos pendientes |
| Hum. Suelo | Agua en la tierra |
| Criterio Agroclimático | ¿Cómo está el tiempo para su maíz? |
| Cobertura del Campo | Dónde tomó sus fotos |
| Satelital / Estándar | Foto aérea / Calles |
| Impacto Colectivo / Rango / Master Field | Su ayuda / Nivel / Maestro del campo |
| GPS: 13.6929, -89.2182 | Lugar guardado |
| N/D | Sin dato |

Los umbrales de "Muy seguro" se prueban con usuarios antes de fijarlos. Los umbrales de partida son: 90 % o más, de 70 % a 89 % y menos de 70 %.

### Nombres de las clases

Se conserva el nombre conocido y se agrega una línea que diga cómo se ve.

| Nombre | Cómo se ve |
|---|---|
| Hoja sana | Verde parejo, sin manchas |
| Roya | Granitos café rojizos en las dos caras de la hoja |
| Tizón | Manchas grandes, largas y secas |
| Mancha gris | Rayas grises entre las venas |
| Necrosis letal | La planta se seca desde la punta |
| Gusano cogollero | Hojas comidas y excremento en el cogollo |
| Falta de nitrógeno | Amarillo en forma de V desde la punta |
| Falta de fósforo | Hoja morada |
| Falta de potasio | La orilla de la hoja se pone amarilla y se seca |

La guía de avance sigue el mismo criterio y no usa "color herrumbre", "forma de puro" ni "cabeza de alfiler".

## Fase 3. Fotos de referencia

Un único catálogo de contenido asocia a cada clase su nombre, la línea "cómo se ve" y una o dos fotos. Ese catálogo alimenta todos los usos:

| Pantalla | Uso |
|---|---|
| Inicio | Bloque "¿Qué puede reconocer la app?" con acceso a las 9 clases con foto |
| Resultado | "Compare con su hoja": su foto junto a la de ejemplo |
| Resultado poco seguro | Las dos opciones más probables, cada una con foto |
| Avisar que no es correcto y Aportar | Selección tocando la foto, no solo el nombre, más la opción "No sé" si el servidor la admite |
| Imagen no reconocida | Un ejemplo de foto buena y uno de foto mala |
| Historial | Los filtros llevan miniatura |

### Origen de las fotos

- Salen del corpus del clasificador, priorizando fuentes CC BY 4.0 y CC0, y fotos de campo.
- La roya común no tiene fotos CC BY en el corpus. Se busca una foto propia o CC BY / CC0 y, si no la hay, se usa una CC BY-NC-SA 4.0 con su atribución.
- Cada foto se revisa visualmente y la aprueba alguien con criterio agronómico.
- El crédito de cada foto se agrega a "Licencias y créditos" y a `THIRD_PARTY_NOTICES.md`.
- Cada foto se reduce a un máximo de 600 px por lado y el conjunto no supera 1 MB.

## Fase 4. Pantalla por pantalla

### Cámara

- Un solo mensaje de instrucción en lugar de los tres actuales, sin tapar el dibujo de la hoja: "Acérquese hasta que la hoja llene la pantalla".
- Ilustración de "así sí / así no", visible la primera vez y disponible después con un botón de ayuda.
- Botones de luz y de cambio de cámara con palabra bajo el icono. El cambio de cámara frontal se quita.
- Al fallar el análisis, decir qué hacer: "No se pudo. Tome la foto otra vez con más luz".

### Resultado

Orden de lectura:

1. Foto, nombre grande y color con icono: bien, vigile o actúe pronto.
2. Qué tan segura está la app, en palabras y sin dona de porcentaje.
3. Comparación con la foto de ejemplo.
4. "Qué hacer", con un máximo de tres pasos visibles.
5. Guía "¿Qué tan avanzado está?".
6. Temperatura, humedad, fecha y lugar, dentro de "Más información".

Cuando la app está poco segura, lo dice antes del nombre y pide otra foto.

### Detalle de una revisión

- Mismo orden y mismos componentes que el resultado, incluido "Qué hacer", que hoy no aparece.
- El aviso de error se muestra cerrado, como un botón "¿No es correcto?". La nota escrita es opcional y va después de elegir la foto.
- La línea de tiempo se reduce a la fecha y al estado del aviso.

### Guía de avance

- Cada nivel lleva un dibujo o foto además del porcentaje.
- Los porcentajes y los centímetros se acompañan de comparaciones: "pocas manchas", "como un dedo".

### Inicio

- El botón principal queda primero, con icono de cámara.
- Las cuatro tarjetas de clima muestran en palabras si hay riesgo, con color e icono.
- La línea "Clima en vivo (GPS) • Tocar para criterio" se vuelve "Tiempo de hoy" o "Sin internet: dato antiguo". Sin dato real no se muestran cifras inventadas.

### Historial

- Cada tarjeta muestra foto, nombre, fecha y la etiqueta bien, vigile o actúe pronto, en lugar del porcentaje y de una recomendación cortada.
- Se quita el buscador de texto, que duplica los filtros.
- El estado vacío explica cómo hacer la primera revisión, con botón.

### Perfil y cuenta

- Antes de los campos de registro e inicio de sesión: "No necesita cuenta para revisar sus hojas".
- Mensajes de error en lenguaje sencillo: "Escriba su correo", "El correo está incompleto".

### Aportar fotos

- El texto dice qué pasa con la foto y con la ubicación antes de enviarla.
- El botón desactivado indica qué falta: "Falta elegir qué tiene la hoja".

## Fase 5. Lectura y toque

- Texto mínimo de 16 px en contenido y 14 px en etiquetas. Hoy hay textos de 10 y 11 px.
- Reemplazar Inter y JetBrains Mono por Atkinson Hyperlegible, diseñada para baja visión. Hanken Grotesk se mantiene en los títulos.
- Texto claro de alto contraste sobre los verdes oscuros, en lugar de los verdes apagados actuales.
- Botones y filtros de al menos 48 px de alto.
- El estado nunca se comunica solo con color.
- La app respeta el tamaño de letra del teléfono sin cortar textos.
- Animaciones breves solo para confirmar una acción o mostrar que la foto se está analizando.

## Orden de trabajo

| Orden | Fase | Tamaño | Depende de |
|---|---|---|---|
| 1 | Fase 1, veracidad | Pequeño | Validación agronómica para 1.10 |
| 2 | Fase 2, lenguaje | Mediano | Nada |
| 3 | Fase 5, lectura y toque | Mediano | Nada |
| 4 | Fase 3, fotos | Mediano | Selección y aprobación de fotos |
| 5 | Fase 4, pantallas | Grande | Fases 2 y 3 |
| 6 | Manual de usuario | Pequeño | Todo lo anterior |

## Cómo saber si funcionó

Prueba con al menos cinco agricultores, sin explicarles la app. Cada persona intenta:

1. Revisar una hoja.
2. Decir con sus palabras qué tiene la hoja y qué tan segura está la app.
3. Decir qué haría después.
4. Encontrar una revisión anterior.
5. Avisar que un resultado no es correcto.

La meta es que cuatro de cinco completen las tareas 1 a 3 sin ayuda. Se anotan las palabras que no entiendan y se ajusta el glosario.

## Queda a criterio de quien lo construya

- Composición exacta de cada componente, iconos y animaciones.
- Estructura del catálogo de clases y de las pruebas.
- Reparto de los cambios en commits.
