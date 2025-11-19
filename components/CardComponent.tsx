import React from 'react';
import { Card, Suit } from '../types';

interface CardProps {
  card: Card;
  onClick?: () => void;
  isSelected?: boolean;
  disabled?: boolean;
  isFaceUp?: boolean;
}

const CardComponent: React.FC<CardProps> = ({ card, onClick, isSelected, disabled, isFaceUp = true }) => {
  const isRed = card.suit === Suit.HEART || card.suit === Suit.DIAMOND;

  if (!isFaceUp) {
    return (
      <div 
        className={`w-24 h-36 rounded-lg border-2 border-stone-800 bg-stone-700 shadow-md flex items-center justify-center relative transition-all duration-200 transform hover:-translate-y-1`}
      >
        <div className="w-20 h-32 border border-stone-600 rounded flex items-center justify-center opacity-50">
          <span className="text-4xl text-stone-500 font-calligraphy">殺</span>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative w-24 h-36">
      {/* Visual Card Container */}
      <div
        onClick={!disabled ? onClick : undefined}
        className={`
          absolute inset-0 rounded-lg border-2 shadow-md cursor-pointer select-none
          flex flex-col justify-between p-2 overflow-hidden bg-[#e8dec8]
          transition-transform duration-200
          ${isSelected ? 'border-yellow-400 ring-2 ring-yellow-400 -translate-y-4' : 'border-stone-400'}
          ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : ''}
          ${!disabled && !isSelected ? 'group-hover:border-yellow-200' : ''}
        `}
      >
        {/* Top Left: Rank & Suit */}
        <div className={`flex flex-col leading-none ${isRed ? 'text-red-700' : 'text-black'}`}>
          <span className="font-bold text-lg">{card.rank}</span>
          <span className="text-lg">{card.suit}</span>
        </div>

        {/* Center: Name */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="font-calligraphy text-3xl writing-vertical text-stone-900 opacity-90">
            {card.name}
          </span>
        </div>

        {/* Bottom Right: Type hint icon/text */}
        <div className="text-xs text-right text-stone-500 font-serif italic mt-auto">
          {card.type}
        </div>
        
        {/* Texture overlay */}
        <div className="absolute inset-0 bg-amber-100 opacity-10 pointer-events-none mix-blend-multiply"></div>
      </div>

      {/* Tooltip */}
      <div className="absolute bottom-[110%] left-1/2 -translate-x-1/2 w-48 bg-stone-900/95 text-stone-200 text-xs p-3 rounded-lg border border-stone-600 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 flex flex-col gap-1 scale-90 group-hover:scale-100 origin-bottom">
          <div className="font-bold text-yellow-500 border-b border-stone-700 pb-1 flex justify-between items-center">
              <span className="text-sm font-calligraphy">{card.name}</span>
              <span className="font-normal text-[10px] text-stone-400 bg-stone-800 px-1 rounded">{card.type}</span>
          </div>
          <div className="leading-relaxed text-stone-300 text-justify">
              {card.description}
          </div>
          {/* Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-stone-900/95"></div>
      </div>
    </div>
  );
};

export default CardComponent;