// src/components/GameBoardParts/FeedbackPanel.jsx
import React from 'react';

// Componente presentacional: panel de retroalimentación y botones de avance
export default function FeedbackPanel({
  answerResult,
  isQuestionClosed,
  correctOptionIndex,
  optionsList,
  isMyTurn,
  turnPlayerObj,
  isIndividual,
  showTurnHostControls,
  handleSkipTurn,
  isSkipping,
  isLeaving,
  canSkipTurn,
  handleNextQuestion,
  advancing,
  canAdvanceManually,
  displayNumber,
  totalQuestions,
}) {
  return (
    <footer className="gameboard__feedback" id="game-feedback" aria-live="polite">
      <div className="gameboard__feedback-info">
        {answerResult ? (
          <p className="gameboard__feedback-text">
            {answerResult.correcta ? (
              <>
                ¡Respuesta correcta! Sumaste{' '}
                <strong className="gameboard__points-earned">
                  +{answerResult.puntosGanados ?? 10} puntos
                </strong>
                .
              </>
            ) : (
              <>
                Respuesta incorrecta.{' '}
                {typeof correctOptionIndex === 'number' &&
                  optionsList[correctOptionIndex] && (
                    <>
                      La correcta era:{' '}
                      <strong>{optionsList[correctOptionIndex]}</strong>
                    </>
                  )}
              </>
            )}
          </p>
        ) : isQuestionClosed ? (
          <p className="gameboard__feedback-text">
            Tiempo agotado / Pregunta cerrada.{' '}
            {typeof correctOptionIndex === 'number' &&
              optionsList[correctOptionIndex] && (
                <>
                  Respuesta correcta:{' '}
                  <strong>{optionsList[correctOptionIndex]}</strong>
                </>
              )}
          </p>
        ) : isMyTurn ? (
          <p className="gameboard__feedback-text">
            Es tu turno, responde la pregunta.
          </p>
        ) : (
          <p className="gameboard__feedback-text">
            Es el turno de{' '}
            <strong>{turnPlayerObj?.nombre || 'otro jugador'}</strong>. Espera a
            que responda...
          </p>
        )}

        <p className="gameboard__auto-advance-note">
          {isIndividual
            ? 'Presiona siguiente para robar la próxima carta...'
            : isQuestionClosed
            ? 'Avanzando automáticamente en 5 segundos (el anfitrión puede adelantar)...'
            : 'Esperando a los demás jugadores...'}
        </p>
      </div>

      {showTurnHostControls && (
        <div className="gameboard__feedback-actions">
          <button
            type="button"
            id="btn-skip-turn"
            className="gameboard__button gameboard__button--skip"
            onClick={handleSkipTurn}
            disabled={isSkipping || isLeaving || !canSkipTurn}
            title="Cerrar la pregunta sin respuesta y pasar al siguiente turno"
          >
            {isSkipping ? 'Saltando...' : 'Saltar turno ⏭'}
          </button>

          <button
            type="button"
            id="btn-next-question"
            className="gameboard__button gameboard__button--next"
            onClick={handleNextQuestion}
            disabled={advancing || !canAdvanceManually}
          >
            {advancing
              ? 'Cargando...'
              : displayNumber >= totalQuestions
              ? 'Ver Resultados Finales →'
              : 'Siguiente Pregunta →'}
          </button>
        </div>
      )}

      {!showTurnHostControls && canAdvanceManually && (
        <button
          type="button"
          id="btn-next-question"
          className="gameboard__button gameboard__button--next"
          onClick={handleNextQuestion}
          disabled={advancing}
        >
          {advancing
            ? 'Cargando...'
            : displayNumber >= totalQuestions
            ? 'Ver Resultados Finales →'
            : 'Siguiente Pregunta →'}
        </button>
      )}
    </footer>
  );
}