/**
 * Configuración centralizada de Redes Sociales y Canales de Contacto para CombatEvolution.
 *
 * NOTA:
 * - Para activar Facebook o TikTok en el Footer, pega la URL exacta en `facebook` o `tiktok`.
 *   Aparecerán automáticamente en la barra de redes.
 * - Para WhatsApp, actualiza `whatsappNumber` con el número oficial del club (código de país sin signos '+' ni espacios).
 */

export const SOCIAL_CONFIG = {
  // Enlace oficial de Instagram
  instagram: "https://www.instagram.com/combatevolutionclub/",

  // Pegar URL de Facebook cuando esté disponible (ej: "https://www.facebook.com/combatevolutionclub")
  // Al tener valor, se mostrará automáticamente en el Footer
  facebook: "https://www.facebook.com/CombatEvolutionClub",

  // Pegar URL de TikTok cuando esté disponible (ej: "https://www.tiktok.com/@combatevolution")
  // Al tener valor, se mostrará automáticamente en el Footer
  tiktok: "https://www.tiktok.com/@combatevolutionclub",

  // TODO: reemplazar por el número real de WhatsApp del club (ej. "573001234567" para Colombia)
  whatsappNumber: "573193915413",

  // Mensaje predeterminado de bienvenida para asesoría técnica/deportiva
  whatsappDefaultMessage: "Hola CombatEvolution, quiero asesoría para elegir mi equipo de combate.",
};

/**
 * Genera el enlace directo a la API wa.me de WhatsApp con mensaje codificado.
 */
export function getWhatsAppUrl(customMessage?: string): string {
  const number = SOCIAL_CONFIG.whatsappNumber.trim();
  const message = encodeURIComponent(customMessage || SOCIAL_CONFIG.whatsappDefaultMessage);
  return `https://wa.me/${number}?text=${message}`;
}
