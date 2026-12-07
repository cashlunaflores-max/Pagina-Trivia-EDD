// src/components/GameBoardParts/Scoreboard.jsx
import React from 'react';

// Componente presentacional: marcador en vivo y botón de salir
export default function Scoreboard({
  partida,
  session,
  answeredInCurrentQ,
  isIndividual,
  isHost,
  kickingId,
  isLeaving,
  handleKickClick,
  handleLeaveClick,
}) {
  return (
    <aside className="gameboard__sidebar" aria-label="Marcador en tiempo real">
      <h3 className="gameboard__sidebar-title">Puntuaciones en Vivo</h3>
      <ul className="gameboard__scoreboard" id="game-live-scoreboard">
        {(partida.jugadores || []).map((jugador) => {
          const yaRespondio = answeredInCurrentQ.includes(jugador.id);
          // Un jugador que salió o fue expulsado queda inactivo pero conserva sus puntos
          const haSalido = jugador.activo === false;
          const canKick =
            !isIndividual && isHost && !haSalido && jugador.id !== session.jugadorId;

          return (
            <li
              key={jugador.id}
              className={`gameboard__score-item ${
                yaRespondio ? 'gameboard__score-item--answered' : ''
              } ${haSalido ? 'gameboard__score-item--left' : ''}`}
            >
              <span className="gameboard__score-name">
                {jugador.nombre} {jugador.id === session.jugadorId ? '(Tú)' : ''}
                {haSalido ? ' (Salió)' : ''}
              </span>
              <span
                className="gameboard__score-status"
                title={haSalido ? 'Salió de la partida' : yaRespondio ? 'Ya respondió' : 'Pensando...'}
              >
                {haSalido ? '🚪' : yaRespondio ? '✔️' : '💭'}
              </span>
              <strong className="gameboard__score-points">
                {jugador.puntos ?? 0} pts
              </strong>
              {canKick && (
                <button
                  type="button"
                  className="gameboard__kick-button"
                  onClick={() => handleKickClick(jugador)}
                  disabled={kickingId !== null || isLeaving}
                  title={`Expulsar a ${jugador.nombre}`}
                  aria-label={`Expulsar a ${jugador.nombre}`}
                >
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        id="btn-leave-game"
        className="gameboard__leave-button"
        onClick={handleLeaveClick}
        disabled={isLeaving}
      >
        {isLeaving ? 'Saliendo...' : isIndividual ? 'Abandonar partida' : 'Salir de la partida'}
      </button>
    </aside>
  );
}