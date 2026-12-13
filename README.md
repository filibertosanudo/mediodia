# Mediodía · sitio para un instalador de paneles solares

Sitio de una empresa de paneles solares de Hermosillo. **Mediodía es un cliente
ficticio**, igual que sus instalaciones y recibos: el sitio se hizo como pieza de
portafolio, para enseñar lo que se le puede construir a un instalador real.

**Pruébalo en https://mediodia-beta.vercel.app**: escribe lo que pagaste de luz,
agenda una visita y mírala llegar al
[panel del instalador](https://mediodia-beta.vercel.app/panel).

Hecho por [Filiberto Sañudo](https://github.com/filibertosanudo). Es el cuarto
sistema de la serie por giro de negocio, después de
[Marea](https://github.com/filibertosanudo/marea-restaurant) (restaurantes),
[Voltio](https://github.com/filibertosanudo/voltio) (talleres de reparación) y
[Lindero](https://github.com/filibertosanudo/inmobilaria) (inmobiliarias).

<p align="center">
  <img src="docs/capturas/inicio.jpg" alt="El inicio: la pregunta y el recibo escrito en grande" width="70%">
  <img src="docs/capturas/movil-inicio.jpg" alt="El inicio en el celular" width="24%">
</p>

<details>
<summary>Más pantallas</summary>
<p align="center">
  <img src="docs/capturas/propuesta.jpg" alt="La propuesta: paneles, precio, retorno y financiamiento" width="70%">
  <img src="docs/capturas/techo.jpg" alt="Los paneles sobre la losa, con las sombras" width="70%">
  <img src="docs/capturas/movil-techo.jpg" alt="El techo en el celular" width="24%">
  <img src="docs/capturas/instalaciones.jpg" alt="Recibos antes y después" width="70%">
  <img src="docs/capturas/visita.jpg" alt="El formulario para agendar la visita técnica" width="70%">
  <img src="docs/capturas/movil-enviada.jpg" alt="La visita agendada, en el celular" width="24%">
  <img src="docs/capturas/compartir.png" alt="La imagen que aparece al compartir el enlace" width="70%">
</p>
</details>

## La idea

Quien busca paneles solares tiene una sola pregunta: *¿me conviene?* Y la
única pista que tiene es su recibo de CFE. El sitio empieza por ahí: el inicio
es la pregunta **"¿Cuánto pagaste de luz en julio y agosto?"** con la cifra
escrita en grande, y la respuesta cambia mientras se escribe. Cada sección de
abajo responde la siguiente duda, y al final todo lo calculado viaja en el
mensaje de WhatsApp para agendar la visita técnica.

## Qué tiene

- **Del recibo a la propuesta en un minuto.** Con el total del recibo de julio
  y agosto y la tarifa (1F o DAC) se estiman los seis recibos del año, cuántos
  paneles hacen falta para pagar el mínimo, cuánto cuestan instalados, en
  cuánto tiempo se pagan solos y lo que quedaría cada bimestre con paneles.
- **La tarifa real de Hermosillo.** Escalones de verano (mayo a octubre) y de
  invierno de la 1F, el mínimo de 25 kWh que CFE cobra siempre, la tarifa DAC
  con su cargo fijo, y un medidor de qué tan cerca está la casa del límite
  de 2,500 kWh al mes que la manda a DAC.
- **Medición neta.** Lo que los paneles generan de más en primavera se queda
  como saldo y se usa en el verano, como lo hace CFE. Se simulan dos años y se
  toma el segundo, para que el saldo llegue al invierno como en la vida real.
- **Cuántos paneles, a tu gusto.** Un deslizador cambia la cantidad; el precio,
  el ahorro, el retorno y la gráfica se recalculan. Con menos paneles se ahorra
  menos pero se pagan más rápido, y el sitio lo dice tal cual.
- **Lo que ahorras contra lo que pagaste.** Gráfica de 25 años con el punto en
  que el ahorro alcanza el precio, con tooltip por año y una tabla para quien
  no ve la gráfica.
- **Mándaselo a quien decide contigo.** En una casa casi nunca decide una sola
  persona: un botón manda el cálculo por WhatsApp con un enlace
  (`/?recibo=8400&tarifa=1F&paneles=14`) que abre la página con el mismo
  recibo y los mismos paneles.
- **A meses.** Mensualidad a 12–60 meses contra lo que se deja de pagar de luz,
  con la diferencia explicada sin maquillar.
- **Así quedarían en tu techo.** La losa vista desde arriba con los paneles
  acomodados: mirando al sur, inclinados 20°, con el pasillo entre filas que
  evita que se tapen en diciembre, y sin poner paneles donde el tinaco les hace
  sombra en invierno. Se cambian las medidas, hacia dónde mira la fachada, la
  esquina del tinaco (tocándola en el dibujo) y la época y hora, y las sombras
  se mueven con la trayectoria real del sol en Hermosillo.
- **Siempre a un toque de agendar.** En el celular, al dejar atrás la
  calculadora queda abajo una barra con los paneles, el precio y el botón para
  agendar; se esconde al llegar al formulario.
- **Agenda tu visita técnica.** Nombre, WhatsApp, colonia, día y turno. Abre
  WhatsApp con el mensaje escrito: el recibo, la tarifa, los paneles (y si los
  eligió la persona o eran los recomendados) y el precio. La visita llega al
  panel del instalador, y la confirmación lleva un enlace para verla ahí.
- **Razones para confiar junto al cálculo:** visita sin costo, el trámite con
  CFE lo hace la empresa, 25 años de garantía en los paneles y el seguimiento
  desde el celular.
- **Recibos antes y después, proceso en cinco pasos y preguntas frecuentes**
  sobre el calor, el polvo, los apagones, el granizo y el trámite con CFE.
- **Imagen para compartir** por WhatsApp con la misma pregunta del inicio,
  ícono, `robots.txt` y `sitemap.xml`.
- **Accesible:** cada control tiene nombre, los botones de opción usan
  `aria-pressed`, las respuestas se anuncian con `aria-live`, el foco se ve en
  fondo claro y oscuro, y se respeta "reducir movimiento". Revisado con axe en
  computadora y celular, sin problemas.

## Panel del instalador

En `/panel` está lo que ve la empresa. Las visitas que se agendan en el sitio
llegan solas, con el recibo, la tarifa y los paneles que eligió cada cliente.

<p align="center">
  <img src="docs/capturas/panel-hoy.jpg" alt="Hoy: cifras, pendientes y trámites con CFE" width="70%">
  <img src="docs/capturas/movil-panel-detalle.jpg" alt="El detalle de un cliente en el celular" width="24%">
</p>

<details>
<summary>Más pantallas del panel</summary>
<p align="center">
  <img src="docs/capturas/panel-clientes.jpg" alt="Los clientes por etapa" width="70%">
  <img src="docs/capturas/panel-cfe.jpg" alt="El trámite con CFE paso por paso" width="70%">
</p>
</details>

- **Hoy.** Visitas de la semana, propuestas por cerrar y cuánto dinero hay en
  juego, lo vendido en 30 días y las casas que ya generan. Abajo, lo que toca
  hoy y mañana (las propuestas sin respuesta y lo atrasado, primero), los
  trámites con CFE con su avance y de dónde llegan los clientes: la
  calculadora del sitio se mide contra WhatsApp, recomendaciones y anuncios.
- **Clientes por etapa:** visita técnica, propuesta enviada, firmó,
  instalación y trámite con CFE; aparte, los que ya generan y los que no
  siguieron, con el motivo. En el celular se ve una etapa a la vez; al buscar,
  todas las que tengan resultados.
- **El detalle de cada cliente** con su cálculo (recibo, paneles, precio y
  retorno) y el **siguiente paso**: un botón para avanzarlo y un mensaje de
  WhatsApp ya escrito para ese momento (confirmar la visita, mandar la
  propuesta, dar seguimiento, avisar la fecha de instalación, contar cómo va
  CFE, pedir una recomendación).
- **El trámite con CFE paso por paso:** solicitud ingresada, inspección y
  medidor bidireccional, cada uno con su fecha. Si un paso lleva más de 15
  días, el panel avisa que toca llamar. Con el medidor cambiado, el cliente
  pasa solo a "generando".
- **Seguimiento para el cliente** en `/seguimiento/<id>`. El instalador se lo
  manda por WhatsApp desde la ficha y el cliente ve sus siete pasos (visita,
  propuesta, firma, instalación, solicitud, inspección y medidor), qué sigue,
  cuánto suele tardar CFE y, si ya pasó de lo normal, que la empresa ya está
  llamando. La pregunta que más llega por WhatsApp, "¿y ya cuándo cambian el
  medidor?", se contesta sola. Con el medidor puesto, la página cuenta lo que
  llevan sus paneles hoy (sube mientras hay sol) y lo que ya no le pagó a CFE,
  y le pide recomendar la calculadora a quien pague mucho de luz.
- **Recomendaciones que se cumplen.** El cliente recomienda con su propio
  enlace (`/?r=<id>`); quien llega con él ve que viene recomendado, y su visita
  entra al panel como "Recomendación de un cliente", con el nombre de quien lo
  mandó. La ficha de quien recomienda lleva la cuenta: a quién recomendó, en
  qué etapa va cada uno y el bono de $2,000 por cada uno que firma, con el
  WhatsApp para avisarle. Él ve lo mismo en su página de seguimiento.
- **El primer recibo contra lo prometido.** Cuando llega el primer recibo con
  paneles se anota en la ficha y se compara con lo estimado y con lo que habría
  pagado sin paneles; el cliente lo ve en su seguimiento.
- **Limpieza cada seis meses.** A los seis meses del medidor (o de la última
  limpieza) aparece en "Hoy" con el WhatsApp para ofrecerla; si el cliente
  tiene bono por recomendar, va sin costo. Es el ingreso que sigue después de
  instalar.
- Notas por cliente, el motivo de quien no siguió y un enlace con `#id` para
  abrir a cualquiera desde el resumen o desde el sitio.

En la demo los datos viven en el navegador de quien la prueba (no hay
servidor): cada quien mueve su propia copia, las fechas de muestra se recorren
para que "mañana" siga siendo mañana, y "Reiniciar demo" vuelve al principio.

## Los cálculos

Todo está en `lib/`, sin dependencias:

| Archivo | Qué hace |
| --- | --- |
| `lib/tarifa.ts` | Tarifas 1F y DAC, consumo mes a mes, generación por kWp en Hermosillo, medición neta, precio, retorno y financiamiento |
| `lib/sol.ts` | Posición del sol en Hermosillo a cualquier hora y día, y hacia dónde cae una sombra |
| `lib/techo.ts` | Acomodo de los paneles en la losa, pasillo entre filas, sombra del tinaco y de cada panel |
| `lib/panel/` | Clientes de muestra, etapas, trámite con CFE y el almacén del panel |

Las cuotas de CFE, la curva de consumo y el precio por panel son
aproximados: sirven para dar un orden de magnitud honesto, no sustituyen la
visita técnica. Un instalador real cambia sus precios en `precioSistema` y sus
datos en `lib/negocio.ts`.

## Diseño

El amarillo de un letrero de obra al sol de las dos de la tarde y el azul casi
negro de un panel. Las cifras van en Big Shoulders, una condensada de letrero;
el texto, en Atkinson Hyperlegible Next, hecha para leerse fácil. El verde se
reserva para el recibo con paneles y el rojo para la advertencia de DAC.

## Correr el proyecto

```bash
npm install
npm run dev
```

Next.js 16 (App Router), React 19 y Tailwind CSS 4. No necesita base de datos
ni llaves: se publica tal cual en Vercel.
