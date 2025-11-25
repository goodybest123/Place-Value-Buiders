
import React from 'react';
import { BlockType, BlockInstance } from '../types';

interface BlockProps {
  type: BlockType;
}

const Block: React.FC<BlockProps> = ({ type }) => {
  const baseClasses = 'rounded-md shadow-sm animate-snap-in';
  const styles = {
    ones: `w-6 h-6 ${baseClasses} block-ones`,
    tens: `w-6 h-24 ${baseClasses} block-tens`,
    hundreds: `w-24 h-24 ${baseClasses} block-hundreds`,
  };
  return <div className={styles[type]} />;
};

interface PlaceValueColumnProps {
    place: keyof ConstructionZoneProps['inputValues'];
    blocks: BlockInstance[];
    inputValue: string;
    onInputChange: (place: keyof ConstructionZoneProps['inputValues'], value: string) => void;
    onRemoveBlock: (id: string) => void;
    isCorrect: boolean;
    gameMode: 'build' | 'identify' | 'create';
    onDragStartItem: (data: string) => void;
    onDragEndItem: () => void;
}

const PlaceValueColumn: React.FC<PlaceValueColumnProps> = ({ place, blocks, inputValue, onInputChange, isCorrect, gameMode, onDragStartItem, onDragEndItem }) => {
    const title = place.charAt(0).toUpperCase() + place.slice(1);
    
    // In Build mode, inputs are read-only (they show the target).
    // In Identify AND Create mode, inputs are editable (user types answer).
    const isReadOnly = gameMode === 'build';

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, blockId: string) => {
        if (isCorrect) {
            e.preventDefault();
            return;
        }
        const data = `remove:${blockId}`;
        e.dataTransfer.setData('text/plain', data);
        onDragStartItem(data);
    };

    return (
        <div className="flex-1 flex flex-col items-center gap-2 p-2 rounded-lg bg-black/10 min-h-[250px]">
            <label htmlFor={`${place}-input`} className="font-bold text-white uppercase text-sm tracking-wider">{title}</label>
            <input
                id={`${place}-input`}
                type="text"
                maxLength={1}
                value={inputValue}
                onChange={(e) => onInputChange(place, e.target.value)}
                readOnly={isReadOnly || isCorrect}
                disabled={isReadOnly || isCorrect}
                className={`w-16 h-16 text-4xl font-bold text-center rounded-md shadow-inner transition-colors
                    ${isReadOnly 
                        ? 'bg-slate-200 text-slate-500 border-2 border-slate-300 cursor-default' 
                        : 'bg-white text-black border-2 border-sky-400 focus:ring-4 focus:ring-sky-200 focus:outline-none'
                    }
                    ${isCorrect ? 'bg-green-100 border-green-400 text-green-800' : ''}
                `}
            />
            <div className={`flex ${place === 'tens' ? 'flex-col' : 'flex-row'} flex-wrap justify-center items-start gap-2 pt-2`}>
                {blocks.map(block => (
                    <div
                        key={block.id}
                        draggable={!isCorrect}
                        onDragStart={(e) => handleDragStart(e, block.id)}
                        onDragEnd={onDragEndItem}
                        className={!isCorrect ? 'cursor-grab active:cursor-grabbing transition-transform hover:scale-105' : ''}
                        aria-label={`Draggable ${block.type} block`}
                    >
                        <Block type={block.type} />
                    </div>
                ))}
            </div>
        </div>
    )
}


interface ConstructionZoneProps {
  blocks: BlockInstance[];
  onDrop: (type: BlockType) => void;
  onRemoveBlock: (id: string) => void;
  isCorrect: boolean;
  isDragging: boolean;
  setIsDragging: (isDragging: boolean) => void;
  inputValues: { hundreds: string; tens: string; ones: string; };
  onInputChange: (place: keyof ConstructionZoneProps['inputValues'], value: string) => void;
  gameMode: 'build' | 'identify' | 'create';
  draggedItem: string | null;
  onDragStartItem: (data: string) => void;
  onDragEndItem: () => void;
}

const ConstructionZone: React.FC<ConstructionZoneProps> = ({ blocks, onDrop, onRemoveBlock, isCorrect, isDragging, setIsDragging, inputValues, onInputChange, gameMode, draggedItem, onDragStartItem, onDragEndItem }) => {

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const type = e.dataTransfer.getData('text/plain') as BlockType;
    if (['ones', 'tens', 'hundreds'].includes(type)) {
      onDrop(type);
    }
  };
  
  const handleDragEnter = () => {
      if (!draggedItem?.startsWith('remove:')) {
          setIsDragging(true);
      }
  }

  const organizeBlocks = () => {
    const organized: { [key in BlockType]: BlockInstance[] } = {
      hundreds: [],
      tens: [],
      ones: [],
    };
    blocks.forEach(block => organized[block.type].push(block));
    return organized;
  };
  
  const { hundreds, tens, ones } = organizeBlocks();

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnter={handleDragEnter}
      onDragLeave={() => setIsDragging(false)}
      className={`relative ${gameMode === 'build' ? 'blueprint-grid' : 'creation-grid'} p-4 rounded-xl transition-all duration-300 ${isDragging ? 'ring-4 ring-cyan-400 ring-offset-8 ring-offset-yellow-400' : ''} ${isCorrect ? 'ring-4 ring-green-500 ring-offset-8 ring-offset-green-200' : ''}`}
    >
        <div className="flex flex-col sm:flex-row gap-4 pt-4 sm:pt-10">
            <PlaceValueColumn place="hundreds" blocks={hundreds} inputValue={inputValues.hundreds} onInputChange={onInputChange} onRemoveBlock={onRemoveBlock} isCorrect={isCorrect} gameMode={gameMode} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
            <PlaceValueColumn place="tens" blocks={tens} inputValue={inputValues.tens} onInputChange={onInputChange} onRemoveBlock={onRemoveBlock} isCorrect={isCorrect} gameMode={gameMode} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
            <PlaceValueColumn place="ones" blocks={ones} inputValue={inputValues.ones} onInputChange={onInputChange} onRemoveBlock={onRemoveBlock} isCorrect={isCorrect} gameMode={gameMode} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
        </div>
    </div>
  );
};

export default ConstructionZone;
