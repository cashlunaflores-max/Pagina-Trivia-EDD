// src/components/GameBoardParts/DeckProgress.jsx
import React from 'react';

// Componente presentacional: progreso del mazo de cartas
export default function DeckProgress({
  totalQuestions,
  deckHistory,
  currentZeroIdx,
  remainingCards,
}) {
  return (
    <div className="gameboard__deck-container" aria-label="Progreso del mazo de cartas">
      <div className="gameboard__deck-slots" id="deck-slots-container">
        {Array.from({ length: totalQuestions }).map((_, idx) => {
          const status = deckHistory[idx];
          let slotClass = 'deck-slot';

          if (idx === currentZeroIdx && !status) {
            slotClass += ' deck-slot--current';
          } else if (status === 'correct') {
            slotClass += ' deck-slot--correct';
          } else if (status === 'wrong') {
            slotClass += ' deck-slot--wrong';
          } else if (status === 'unanswered') {
            slotClass += ' deck-slot--unanswered';
          }

          return (
            <span key={idx} className={slotClass}>
              {idx + 1}
            </span>
          );
        })}
      </div>
      <span className="gameboard__deck-label">
        Quedan <strong id="deck-remaining-count">{remainingCards}</strong> cartas
      </span>
    </div>
  );
}