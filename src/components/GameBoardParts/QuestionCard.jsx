// src/components/GameBoardParts/QuestionCard.jsx
import React from 'react';
import OptionsList from './OptionsList';
import FeedbackPanel from './FeedbackPanel';

// Componente presentacional: carta de la pregunta (categoría, enunciado, opciones y retroalimentación)
export default function QuestionCard({
  cardAnimClass,
  categoryText,
  questionText,
  isQuestionClosed,
  optionsList,
  correctOptionIndex,
  selectedOption,
  answerResult,
  optionsDisabled,
  handleSelectOption,
  showFeedbackPanel,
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
    <div className={`gameboard__card-flipper ${cardAnimClass}`} id="game-card-flipper">
      <header className="gameboard__question-header">
        <span className="gameboard__category" id="game-category">
          {categoryText}
        </span>
        <span
          className="gameboard__state-badge gameboard__state-badge--open"
          id="game-question-state"
        >
          {isQuestionClosed ? 'Pregunta Cerrada' : 'Pregunta Abierta'}
        </span>
      </header>

      <h2 id="gameboard-question-text" className="gameboard__question">
        {questionText}
      </h2>

      <OptionsList
        optionsList={optionsList}
        correctOptionIndex={correctOptionIndex}
        selectedOption={selectedOption}
        answerResult={answerResult}
        optionsDisabled={optionsDisabled}
        handleSelectOption={handleSelectOption}
      />

      {showFeedbackPanel && (
        <FeedbackPanel
          answerResult={answerResult}
          isQuestionClosed={isQuestionClosed}
          correctOptionIndex={correctOptionIndex}
          optionsList={optionsList}
          isMyTurn={isMyTurn}
          turnPlayerObj={turnPlayerObj}
          isIndividual={isIndividual}
          showTurnHostControls={showTurnHostControls}
          handleSkipTurn={handleSkipTurn}
          isSkipping={isSkipping}
          isLeaving={isLeaving}
          canSkipTurn={canSkipTurn}
          handleNextQuestion={handleNextQuestion}
          advancing={advancing}
          canAdvanceManually={canAdvanceManually}
          displayNumber={displayNumber}
          totalQuestions={totalQuestions}
        />
      )}
    </div>
  );
}