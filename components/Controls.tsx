
import React from 'react';

interface ControlsProps {
  currentTotal: number;
  blockCounts: { hundreds: number; tens: number; ones: number };
  onCheck: () => void;
  onClear: () => void;
  onNext: () => void;
  isCorrect: boolean;
  gameMode?: 'build' | 'identify' | 'create';
}

const EquationPart: React.FC<{ value: number, label: string }> = ({ value, label }) => (
    value > 0 ? <><span className="font-mono text-2xl md:text-3xl">{value}</span><span className="text-xs md:text-sm text-gray-500">{label}</span></> : null
);

const Controls: React.FC<ControlsProps> = ({ currentTotal, blockCounts, onCheck, onClear, onNext, isCorrect, gameMode = 'build' }) => {
  const equationParts = [
    { value: blockCounts.hundreds * 100, label: 'H' },
    { value: blockCounts.tens * 10, label: 'T' },
    { value: blockCounts.ones, label: 'O' }
  ].filter(p => p.value > 0);

  return (
    <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4 bg-gray-200/50 p-3 rounded-lg flex-1 min-h-[80px]">
        {/* Only show the current total in Build mode. In Identify/Create mode, that's the answer! */}
        {gameMode === 'build' || isCorrect ? (
            <div className="text-left w-full">
                <h3 className="text-xs font-bold text-gray-500 uppercase">Your Build Total</h3>
                <div className="flex items-end gap-2 text-gray-700 flex-wrap">
                    {equationParts.map((part, i) => (
                        <React.Fragment key={i}>
                            <EquationPart value={part.value} label={part.label} />
                            {i < equationParts.length - 1 && <span className="text-xl mx-1">+</span>}
                        </React.Fragment>
                    ))}
                     {equationParts.length > 0 && <span className="text-xl mx-1">=</span>}
                     <span className={`text-4xl md:text-5xl font-bold text-gray-800`}>{currentTotal}</span>
                </div>
            </div>
        ) : (
            <div className="text-center w-full text-gray-500 font-bold italic">
                ??? (Count the blocks!)
            </div>
        )}
      </div>
      <div className="flex items-center gap-3">
        {isCorrect ? (
          <button
            onClick={onNext}
            className="w-full md:w-auto py-3 px-6 text-xl font-bold text-white bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all active:scale-95 transform flex items-center gap-2"
          >
            Next Challenge
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l4 4m0 0l-4 4m4-4H3" /></svg>
          </button>
        ) : (
          <>
            <button
              onClick={onClear}
              aria-label="Clear Blocks"
              title="Clear Blocks"
              disabled={gameMode === 'identify'}
              className={`p-3 text-sm font-semibold text-gray-600 bg-yellow-400 rounded-full shadow-md active:scale-95 transition-colors ${gameMode === 'identify' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-yellow-500'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
            <button
              onClick={onCheck}
              className="py-3 px-6 text-xl font-bold text-white bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all active:scale-95 transform flex items-center gap-2"
            >
              Check
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Controls;
