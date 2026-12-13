/**
 * Los datos de la empresa. Mediodía es ficticia: es el cliente de muestra con
 * el que se enseña el sitio. Un cliente real cambia este archivo.
 */
export const negocio = {
  nombre: "Mediodía",
  nombreLegal: "Mediodía Energía Solar",
  ciudad: "Hermosillo",
  direccion: "Blvd. Navarrete 500, local 2, Hermosillo, Son.",
  telefono: "662 000 0000",
  /** Número de WhatsApp en formato internacional, sin signos. */
  whatsapp: "526620000000",
  horario: "Lunes a viernes de 8:00 a 18:00, sábados de 8:00 a 13:00",
  urlSitio: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://mediodia.example",
  codigoFuente: "https://github.com/filibertosanudo/mediodia",
} as const;

/** Enlace a WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/** Colonias donde se ofrece la visita técnica sin costo. */
export const COLONIAS = [
  "Centro",
  "Country Club",
  "El Llano",
  "La Encantada",
  "Las Quintas",
  "Los Lagos",
  "Modelo",
  "Pitic",
  "Puerta Real",
  "Real del Arco",
  "Santa Fe",
  "Valle Grande",
  "Villa de Seris",
  "Villa Satélite",
  "Otra colonia",
] as const;
