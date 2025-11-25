
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { BlockType, BlockInstance } from './types';
import Toolbox from './components/JumpLog';
import ConstructionZone from './components/NumberLine';
import Controls from './components/Controls';
import InteractiveBackground from './components/InteractiveBackground';

// --- TYPES ---
export type GameMode = 'build' | 'identify' | 'create';

// --- HELPER FUNCTIONS ---
const generateRandomNumber = () => Math.floor(Math.random() * 998) + 1; // 1 to 999

const generateBlocksForNumber = (num: number): BlockInstance[] => {
    const blocks: BlockInstance[] = [];
    const h = Math.floor(num / 100);
    const t = Math.floor((num % 100) / 10);
    const o = num % 10;
    
    const createId = () => `auto-${Date.now()}-${Math.random()}`;
    
    for (let i = 0; i < h; i++) blocks.push({ id: createId(), type: 'hundreds' });
    for (let i = 0; i < t; i++) blocks.push({ id: createId(), type: 'tens' });
    for (let i = 0; i < o; i++) blocks.push({ id: createId(), type: 'ones' });
    
    return blocks;
};

// --- HELPER COMPONENTS ---

const Header: React.FC = () => (
  <header className="text-center py-4 relative z-10">
    <h1 className="text-5xl md:text-6xl font-extrabold text-white tracking-wide" style={{ textShadow: '4px 4px 0px #78350f, 8px 8px 0px rgba(0,0,0,0.2)' }}>
      Place Value Builders
    </h1>
  </header>
);

const ModeSwitcher: React.FC<{
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
}> = ({ mode, onModeChange }) => (
  <div className="flex flex-col sm:flex-row justify-center bg-sky-800/80 backdrop-blur-md p-1 rounded-2xl sm:rounded-full my-4 max-w-2xl mx-auto z-10 shadow-lg gap-1 sm:gap-0" role="tablist" aria-label="Game Mode">
    <button
      id="build-mode-tab"
      role="tab"
      aria-selected={mode === 'build'}
      onClick={() => onModeChange('build')}
      className={`flex-1 py-2 px-4 text-sm sm:text-base font-bold rounded-xl sm:rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-sky-800 focus-visible:ring-white ${
        mode === 'build' ? 'bg-white text-sky-700 shadow' : 'bg-transparent text-white hover:bg-white/20'
      }`}
    >
      Build It
    </button>
    <button
      id="identify-mode-tab"
      role="tab"
      aria-selected={mode === 'identify'}
      onClick={() => onModeChange('identify')}
      className={`flex-1 py-2 px-4 text-sm sm:text-base font-bold rounded-xl sm:rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-sky-800 focus-visible:ring-white ${
        mode === 'identify' ? 'bg-white text-sky-700 shadow' : 'bg-transparent text-white hover:bg-white/20'
      }`}
    >
      Find It
    </button>
    <button
      id="create-mode-tab"
      role="tab"
      aria-selected={mode === 'create'}
      onClick={() => onModeChange('create')}
      className={`flex-1 py-2 px-4 text-sm sm:text-base font-bold rounded-xl sm:rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-sky-800 focus-visible:ring-white ${
        mode === 'create' ? 'bg-white text-sky-700 shadow' : 'bg-transparent text-white hover:bg-white/20'
      }`}
    >
      Create & Count
    </button>
  </div>
);

const Confetti: React.FC = () => {
    const colors = ['#f87171', '#4ade80', '#facc15', '#60a5fa'];
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
            {Array.from({ length: 50 }).map((_, i) => (
                <div
                    key={i}
                    className="confetti"
                    style={{
                        left: `${Math.random() * 100}%`,
                        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
                        animationDelay: `${Math.random() * 2}s`,
                        transform: `scale(${Math.random() * 0.5 + 0.5})`,
                    }}
                />
            ))}
        </div>
    );
};

// --- MAIN APP ---

const App: React.FC = () => {
  const [gameMode, setGameMode] = useState<GameMode>('build');
  const [inputValues, setInputValues] = useState({ hundreds: '', tens: '', ones: '' });
  const [droppedBlocks, setDroppedBlocks] = useState<BlockInstance[]>([]);
  const [feedback, setFeedback] = useState('');
  const [isCorrect, setIsCorrect] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  // Initialize game on load
  useEffect(() => {
      startNewGame('build');
  }, []);

  const playSound = useCallback((soundId: string) => {
    const sound = document.getElementById(soundId) as HTMLAudioElement;
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(e => console.error("Audio play failed:", e));
    }
  }, []);

  const startNewGame = useCallback((mode: GameMode) => {
      setIsCorrect(false);
      
      if (mode === 'build') {
          // Generate a target number
          const target = generateRandomNumber();
          const h = Math.floor(target / 100).toString();
          const t = Math.floor((target % 100) / 10).toString();
          const o = (target % 10).toString();
          
          setInputValues({ hundreds: h, tens: t, ones: o });
          setDroppedBlocks([]); // Clear board
          setFeedback(`Build the number ${target} using blocks!`);
      } else if (mode === 'identify') {
          // Generate blocks
          const target = generateRandomNumber();
          const blocks = generateBlocksForNumber(target);
          
          setDroppedBlocks(blocks);
          setInputValues({ hundreds: '', tens: '', ones: '' }); // Clear inputs
          setFeedback('Count the blocks and type the number!');
      } else {
          // Create mode
          setDroppedBlocks([]);
          setInputValues({ hundreds: '', tens: '', ones: '' });
          setFeedback('Build any number you like, then type it in the boxes!');
      }
  }, []);
  
  const handleModeChange = useCallback((newMode: GameMode) => {
    if (newMode === gameMode) return;
    setGameMode(newMode);
    startNewGame(newMode);
  }, [gameMode, startNewGame]);
  
  const handleInputChange = (place: keyof typeof inputValues, value: string) => {
    if (isCorrect) return;
    // Allow only single digits 0-9
    const sanitizedValue = value.slice(-1).replace(/[^0-9]/g, '');
    setInputValues(prev => ({ ...prev, [place]: sanitizedValue }));
    if (gameMode === 'identify' || gameMode === 'create') {
        // Feedback is less intrusive during typing
    }
  };

  const inputValueNumber = useMemo(() => {
    const h = parseInt(inputValues.hundreds || '0', 10);
    const t = parseInt(inputValues.tens || '0', 10);
    const o = parseInt(inputValues.ones || '0', 10);
    return h * 100 + t * 10 + o;
  }, [inputValues]);

  const blockCounts = useMemo(() => {
    const counts = { hundreds: 0, tens: 0, ones: 0 };
    droppedBlocks.forEach(block => counts[block.type]++);
    return counts;
  }, [droppedBlocks]);
  
  const currentTotal = useMemo(() => {
      return blockCounts.hundreds * 100 + blockCounts.tens * 10 + blockCounts.ones;
  }, [blockCounts]);

  const handleDragStartItem = useCallback((data: string) => setDraggedItem(data), []);
  const handleDragEndItem = useCallback(() => setDraggedItem(null), []);

  const handleDrop = useCallback((type: BlockType) => {
    if (isCorrect) return;
    const newBlock: BlockInstance = { id: `block-${Date.now()}-${Math.random()}`, type };
    setDroppedBlocks(prev => [...prev, newBlock]);
    playSound('block-action-audio');
    handleDragEndItem();
  }, [isCorrect, playSound, handleDragEndItem]);

  const handleRemoveBlock = useCallback((blockId: string) => {
    if (isCorrect) return;
    setDroppedBlocks(prev => prev.filter(b => b.id !== blockId));
    playSound('block-action-audio');
  }, [isCorrect, playSound]);

  const handleToolboxDrop = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const data = e.dataTransfer.getData('text/plain');
      if (data.startsWith('remove:')) {
          const blockId = data.split(':')[1];
          handleRemoveBlock(blockId);
      }
      handleDragEndItem();
      setIsDragging(false);
  }, [handleRemoveBlock, handleDragEndItem]);

  const handleClear = useCallback(() => {
    setDroppedBlocks([]);
    setIsCorrect(false);
    setFeedback('Board cleared!');
  }, []);

  const handleNext = useCallback(() => {
    startNewGame(gameMode);
  }, [gameMode, startNewGame]);

  const handleCheck = useCallback(() => {
    if (gameMode === 'build') {
      if (currentTotal === inputValueNumber) {
        setFeedback('Well done! You built the target number!');
        setIsCorrect(true);
        playSound('correct-audio');
      } else {
        setFeedback(`Not quite! You have built ${currentTotal}. Try again!`);
      }
    } else if (gameMode === 'identify') {
        if (inputValueNumber === 0 && currentTotal > 0 && inputValues.ones === '') {
             setFeedback("Please type the number you see into the boxes.");
             return;
        }
        if (currentTotal === inputValueNumber) {
            setFeedback('Correct! You identified the number!');
            setIsCorrect(true);
            playSound('correct-audio');
        } else {
            setFeedback(`Not quite. Look carefully at the blocks and try again.`);
        }
    } else {
        // Create mode
        if (currentTotal === 0) {
            setFeedback("Build something with blocks first!");
            return;
        }
        if (currentTotal === inputValueNumber) {
            setFeedback(`Great job! You built ${currentTotal} and typed it correctly!`);
            setIsCorrect(true);
            playSound('correct-audio');
        } else {
            setFeedback(`You built ${currentTotal} but typed ${inputValueNumber}. Try to match them!`);
        }
    }
  }, [gameMode, currentTotal, inputValueNumber, inputValues, playSound]);
  
  const handleAppDragOver = (e: React.DragEvent) => {
    if (draggedItem && draggedItem.startsWith('remove:')) {
      e.preventDefault();
    }
  };

  const handleAppDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedItem && draggedItem.startsWith('remove:')) {
      const blockId = draggedItem.split(':')[1];
      handleRemoveBlock(blockId);
      handleDragEndItem();
      setIsDragging(false);
    }
  };

  const getSidebarTitle = () => {
      switch(gameMode) {
          case 'build': return `Target: ${inputValueNumber}`;
          case 'identify': return "Count the blocks!";
          case 'create': return "Build & Type!";
      }
  };

  return (
    <>
      <InteractiveBackground />
      <div 
          className="min-h-screen p-4 sm:p-6 lg:p-8 flex flex-col items-center relative z-10"
          onDragOver={handleAppDragOver}
          onDrop={handleAppDrop}
      >
        {isCorrect && <Confetti />}
        <div className="w-full max-w-7xl mx-auto flex flex-col pt-4 sm:pt-6">
          <Header />
          <ModeSwitcher mode={gameMode} onModeChange={handleModeChange} />
          <main className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative z-10" id="game-panel">
            <aside className="lg:col-span-1 lg:order-2 flex flex-col gap-2">
              <div className={`bg-sky-800 text-white font-bold text-xl px-4 py-2 rounded-xl shadow-md text-center border-2 border-sky-600`}>
                 {gameMode === 'build' ? (
                     <>Target: <span className="font-mono text-2xl text-yellow-300">{inputValueNumber}</span></>
                 ) : (
                     <span>{getSidebarTitle()}</span>
                 )}
              </div>
              
              {/* Disable Toolbox in Identify mode, Enable in Build and Create */}
              <div className={gameMode === 'identify' ? 'opacity-50 pointer-events-none grayscale' : ''}>
                 <Toolbox 
                    isCorrect={isCorrect} 
                    onDragStartItem={handleDragStartItem}
                    onDragEndItem={handleDragEndItem}
                    onDrop={handleToolboxDrop}
                    draggedItem={draggedItem}
                />
              </div>
            </aside>
            <div className="lg:col-span-3 lg:order-1 flex flex-col gap-6">
              <ConstructionZone 
                blocks={droppedBlocks}
                onDrop={handleDrop}
                onRemoveBlock={handleRemoveBlock}
                isCorrect={isCorrect}
                setIsDragging={setIsDragging}
                isDragging={isDragging}
                inputValues={inputValues}
                onInputChange={handleInputChange}
                gameMode={gameMode}
                draggedItem={draggedItem}
                onDragStartItem={handleDragStartItem}
                onDragEndItem={handleDragEndItem}
              />
              <Controls
                currentTotal={currentTotal}
                blockCounts={blockCounts}
                onCheck={handleCheck}
                onClear={handleClear}
                onNext={handleNext}
                isCorrect={isCorrect}
                gameMode={gameMode}
              />
            </div>
          </main>
          {feedback && (
            <div aria-live="polite" className="fixed bottom-8 left-1/2 transform -translate-x-1/2 min-w-[300px] bg-white p-4 rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.2)] text-center font-bold text-lg text-slate-800 animate-fade-in-down z-20 border-4 border-sky-200">
              {feedback}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default App;
