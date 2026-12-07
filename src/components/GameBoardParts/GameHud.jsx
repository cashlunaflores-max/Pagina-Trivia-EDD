// src/components/GameBoardParts/GameHud.jsx
import React from 'react';

// Componente presentacional: barra superior (pregunta N/total, turno, temporizador) y barra de tiempo
export default function GameHud({
  displayNumber,
  totalQuestions,
  isMyTurn,
  isTurnBased,
  isIndividual,
  partida,
  session,
  turnPlayerObj,
  secondsLeft,
  timePercentage,
}) {
  return (
    <>
      <header className="gameboard__hud">
        <div className="gameboard__progress">
          <span className="gameboard__progress-label">Pregunta</span>
          <strong className="gameboard__progress-count">
            <span id="game-current-q">{displayNumber}</span> /{' '}
            <span id="game-total-q">{totalQuestions}</span>
          </strong>
        </div>

        <div
          className={`gameboard__turn ${isMyTurn ? 'gameboard__turn--my-turn' : ''}`}
          id="game-turn-indicator"
        >
          <span className="gameboard__turn-label">
            {isTurnBased ? 'Turno actual:' : 'Modalidad:'}
          </span>
          <strong className="gameboard__turn-player" id="game-turn-player">
            {isIndividual
              ? 'Individual (Sin límite de tiempo)'
              : isTurnBased
              ? partida.turnoJugadorId === session.jugadorId
                ? `${turnPlayerObj?.nombre || 'Tú'} (Tu turno)`
                : turnPlayerObj?.nombre || 'Esperando...'
              : 'Tiempo Real (Todos responden)'}
          </strong>
        </div>

        <div className="gameboard__timer" id="game-timer" role="timer" aria-live="off">
          <span className="gameboard__timer-icon" aria-hidden="true">⏱️</span>
          <output id="game-seconds-left" className="gameboard__timer-value">
            {isIndividual ? '∞' : secondsLeft}
          </output>
          {!isIndividual && <span className="gameboard__timer-unit">s</span>}
        </div>
      </header>

      <div className="gameboard__time-bar-container">
        <div
          id="game-time-bar"
          className="gameboard__time-bar"
          style={{ width: `${timePercentage}%` }}
        ></div>
      </div>
    </>
  );
}