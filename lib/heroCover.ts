/**
 * Avance del zoom del Hero (0 → 1). Mientras el Hero tapa la pantalla (avance < 0.6),
 * el fondo de ondas no se dibuja, y pasado el 14 % la mancha de tinta deja de renderizarse.
 * `active` solo es true en la página con Hero animado.
 */
export const heroCover = { progress: 0, active: false };
