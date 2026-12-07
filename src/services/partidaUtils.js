// src/utils/partidaUtils.js

// Indica si el jugador sigue formando parte de la partida.
// Devuelve false cuando ya no aparece en la lista de jugadores (sala de espera)
// o cuando aparece con activo === false (partida en curso: salió o fue expulsado).
// Si los datos no son confiables (sin lista o sin id), devuelve true para no sacar a nadie por error.
export const jugadorSigueEnPartida = (partida, jugadorId) => {
  const jugadores = partida?.jugadores;
  if (!jugadorId || !Array.isArray(jugadores) || jugadores.length === 0) return true;
  const yo = jugadores.find((j) => (j.id ?? j.jugadorId) === jugadorId);
  return Boolean(yo) && yo.activo !== false;
};