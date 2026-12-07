// src/components/GameBoardParts/OptionsList.jsx
import React from 'react';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

// Componente presentacional: botones de opciones de respuesta
export default function OptionsList({
  optionsList,
  correctOptionIndex,
  selectedOption,
  answerResult,
  optionsDisabled,
  handleSelectOption,
}) {
  return (
    <div
      className="gameboard__options"
      role="group"
      aria-label="Opciones de respuesta"
      id="game-options-list"
    >
      {optionsList.map((optText, index) => {
        let btnClass = 'gameboard__option';

        if (correctOptionIndex !== null && index === correctOptionIndex) {
          btnClass += ' gameboard__option--correct';
        } else if (
          selectedOption === index &&
          answerResult &&
          !answerResult.correcta
        ) {
          btnClass += ' gameboard__option--wrong';
        } else if (optionsDisabled) {
          btnClass += ' gameboard__option--disabled';
        }

        return (
          <button
            key={index}
            type="button"
            className={btnClass}
            data-option-index={index}
            disabled={optionsDisabled}
            onClick={() => handleSelectOption(index)}
          >
            <span className="gameboard__option-prefix">
              {OPTION_LETTERS[index] || index + 1}
            </span>
            <span className="gameboard__option-text">{optText}</span>
          </button>
        );
      })}
    </div>
  );
}