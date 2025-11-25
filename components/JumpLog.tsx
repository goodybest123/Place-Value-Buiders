
import React from 'react';
import { BlockType } from '../types';

interface DraggableBlockProps {
  type: BlockType;
  label: string;
  isCorrect: boolean;
  onDragStartItem: (data: string) => void;
  onDragEndItem: () => void;
}

const DraggableBlock: React.FC<DraggableBlockProps> = ({ type, label, isCorrect, onDragStartItem, onDragEndItem }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (isCorrect) {
        e.preventDefault();
        return;
    }
    e.dataTransfer.setData('text/plain', type);
    onDragStartItem(type);
  };

  const blockStyles = {
    ones: 'w-10 h-10 block-ones',
    tens: 'w-10 h-20 block-tens',
    hundreds: 'w-24 h-24 block-hundreds',
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        draggable={!isCorrect}
        onDragStart={handleDragStart}
        onDragEnd={onDragEndItem}
        className={`rounded-md shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing transition-all ${blockStyles[type]} ${isCorrect ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:scale-110'}`}
        aria-label={`Draggable ${label} block`}
      >
      </div>
      <span className="font-bold text-gray-700">{label}</span>
    </div>
  );
};

interface ToolboxProps {
    isCorrect: boolean;
    onDragStartItem: (data: string) => void;
    onDragEndItem: () => void;
    onDrop: (e: React.DragEvent) => void;
    draggedItem: string | null;
}

const Toolbox: React.FC<ToolboxProps> = ({ isCorrect, onDragStartItem, onDragEndItem, onDrop, draggedItem }) => {
  const isDropTarget = draggedItem?.startsWith('remove:');

  const handleDragOver = (e: React.DragEvent) => {
    if (isDropTarget) {
      e.preventDefault();
    }
  };
    
  return (
    <div 
        onDrop={onDrop}
        onDragOver={handleDragOver}
        className={`bg-[#a16207] p-2 rounded-xl shadow-lg h-full border-2 border-[#78350f] transition-all ${isDropTarget ? 'ring-4 ring-red-500 ring-offset-4 ring-offset-red-200' : ''}`}
    >
        <div className="bg-[#fef3c7]/90 p-4 rounded-md h-full">
            <h3 className="text-2xl font-bold text-[#78350f] mb-4 text-center">TOOLBOX</h3>
            <div className="flex lg:flex-col items-center justify-around lg:justify-start gap-6">
            <DraggableBlock type="hundreds" label="100" isCorrect={isCorrect} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
            <DraggableBlock type="tens" label="10" isCorrect={isCorrect} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
            <DraggableBlock type="ones" label="1" isCorrect={isCorrect} onDragStartItem={onDragStartItem} onDragEndItem={onDragEndItem} />
            </div>
        </div>
    </div>
  );
};

export default Toolbox;
