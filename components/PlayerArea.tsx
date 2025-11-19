
import React from 'react';
import { Player, GamePhase, Card, EquipType } from '../types';
import CardComponent from './CardComponent';
import { Shield, Sword, Heart, Zap, MoveUp, MoveDown, HeartCrack, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PlayerAreaProps {
  player: Player;
  isCurrentTurn: boolean;
  onCardClick?: (index: number) => void;
  selectedCardIndices?: number[];
  phase: GamePhase;
  isEnemy?: boolean;
  onAvatarClick?: () => void;
  showDodgeEffect?: boolean;
}

const PlayerArea: React.FC<PlayerAreaProps> = ({ 
  player, 
  isCurrentTurn, 
  onCardClick, 
  selectedCardIndices = [], 
  phase,
  isEnemy = false,
  onAvatarClick,
  showDodgeEffect
}) => {
  
  // Calculate visible HP
  const renderHp = () => {
    const hearts = [];
    for (let i = 0; i < player.maxHp; i++) {
      hearts.push(
        <div 
          key={i} 
          className={`
            w-4 h-4 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm
            ${i < player.hp 
                ? 'bg-gradient-to-tr from-green-600 to-green-400 scale-100' 
                : 'bg-stone-800 border border-stone-700 scale-75'}
          `}
        >
        </div>
      );
    }
    return (
        <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded-full mt-[-10px] z-20 relative border border-white/5">
             <span className="text-[10px] font-bold text-stone-400 mr-1">{player.hp}/{player.maxHp}</span>
             {hearts}
        </div>
    );
  };

  const getPhaseText = (p: GamePhase) => {
      switch(p) {
          case GamePhase.DRAW: return "摸牌";
          case GamePhase.PLAY: return "出牌";
          case GamePhase.DISCARD: return "弃牌";
          default: return "";
      }
  }

  // Helper to render an equipment slot
  const renderEquipSlot = (icon: React.ReactNode, type: EquipType, label: string) => {
      const equip = player.equips[type];
      return (
        <div className="relative group/equip">
            <div className={`
                w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center relative overflow-hidden transition-all duration-300
                ${equip 
                    ? 'bg-stone-800 border border-yellow-600/50 shadow-[0_0_10px_rgba(234,179,8,0.1)]' 
                    : 'bg-black/20 border border-stone-700/30'}
            `}>
                {/* Background Icon */}
                <div className={`absolute inset-0 flex items-center justify-center ${equip ? 'opacity-10 text-yellow-500' : 'opacity-20 text-stone-500'}`}>
                    {icon}
                </div>
                
                {/* Card Name */}
                {equip && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-1">
                        <span className="text-[10px] md:text-xs font-calligraphy writing-vertical leading-none tracking-tighter text-stone-200 drop-shadow-md">
                            {equip.name}
                        </span>
                        {type === EquipType.WEAPON && equip.equipStat && (
                            <span className="absolute bottom-0 right-0 bg-stone-900/80 text-[8px] text-yellow-500 px-1 rounded-tl font-mono">
                                范围{equip.equipStat}
                            </span>
                        )}
                    </div>
                )}
            </div>
            
            {/* Hover Tooltip */}
            {equip && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-stone-900/95 text-stone-200 text-[10px] p-3 rounded border border-stone-600 shadow-xl opacity-0 group-hover/equip:opacity-100 pointer-events-none z-50 transition-opacity backdrop-blur-sm">
                    <div className="font-bold text-yellow-500 mb-1 border-b border-stone-700 pb-1">{equip.name}</div>
                    <div className="leading-relaxed">{equip.description}</div>
                </div>
            )}
        </div>
      );
  };

  // Skill Logic for Visuals
  const hasActiveSkill = player.character.id === 'sunquan'; // Only Sun Quan has a clickable active skill in this simplified version
  const isSkillUsed = player.flags['zhiheng'];
  const isSkillReady = hasActiveSkill && !isSkillUsed && isCurrentTurn && phase === GamePhase.PLAY;

  return (
    <div className={`
      relative p-4 rounded-2xl transition-all duration-500 w-full max-w-5xl mx-auto
      flex ${isEnemy ? 'flex-row-reverse' : 'flex-row'} items-end gap-4
      ${isCurrentTurn ? 'bg-black/40 border border-yellow-500/20 shadow-[0_0_40px_rgba(0,0,0,0.3)]' : 'bg-black/20 border border-white/5'}
      backdrop-blur-sm
    `}>
      
      {/* Phase Indicator Badge */}
      {isCurrentTurn && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`absolute ${isEnemy ? '-bottom-3 left-6' : '-top-3 right-6'} z-30 bg-yellow-700 text-yellow-100 px-3 py-0.5 rounded text-xs font-bold shadow-lg border border-yellow-500`}
          >
             {getPhaseText(phase)}阶段
          </motion.div>
      )}

      {/* Avatar Column */}
      <div className="flex flex-col items-center relative shrink-0">
        
        {/* Skill Indicator */}
        <div className={`absolute top-0 ${isEnemy ? '-right-2' : '-left-2'} z-20 pointer-events-none transition-all duration-300`}>
            <div className={`
                p-1.5 rounded-full border shadow-lg flex items-center justify-center relative
                ${hasActiveSkill 
                    ? (isSkillUsed 
                        ? 'bg-stone-900 text-stone-600 border-stone-700 grayscale' // Used/Cooldown
                        : (isSkillReady ? 'bg-stone-800 text-yellow-400 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)] animate-pulse' : 'bg-stone-800 text-yellow-600 border-yellow-800') // Ready vs Waiting
                      )
                    : 'bg-stone-800 text-blue-400 border-blue-900/50' // Passive
                }
            `}>
                <Zap size={12} fill={hasActiveSkill && !isSkillUsed ? "currentColor" : "none"} />
                
                {/* Cooldown Overlay Icon */}
                {hasActiveSkill && isSkillUsed && (
                    <motion.div 
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="absolute -bottom-1 -right-1 bg-black text-stone-500 rounded-full p-[1px] border border-stone-700"
                    >
                        <Clock size={8} />
                    </motion.div>
                )}
            </div>
        </div>

        {/* Injured Status */}
        {player.hp < player.maxHp && (
           <motion.div 
             initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
             className="absolute -top-6 z-30 bg-red-900/80 text-red-200 text-[10px] px-2 py-0.5 rounded-full border border-red-500/50 shadow-lg flex items-center gap-1"
           >
              <HeartCrack size={10} /> 状态不佳
           </motion.div>
        )}

        {/* Avatar Image Container */}
        <div 
            onClick={onAvatarClick}
            className={`
                w-24 h-24 md:w-28 md:h-28 rounded-xl border-[3px] overflow-hidden bg-stone-800 relative shadow-2xl transition-transform cursor-pointer hover:scale-105 active:scale-95 group
                ${player.role === 'Lord' ? 'border-yellow-600' : 'border-blue-600'}
                ${isCurrentTurn ? 'ring-4 ring-yellow-500/10' : 'grayscale-[0.3]'}
            `}
        >
           <img src={player.character.avatarUrl} alt={player.character.name} className="w-full h-full object-cover" />
           
           {/* Hover Overlay hint */}
           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <span className="text-white text-xs font-bold border border-white/30 px-2 py-1 rounded-full backdrop-blur">查看技能</span>
           </div>

           {/* DODGE EFFECT OVERLAY */}
           <AnimatePresence>
             {showDodgeEffect && (
                <motion.div
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: [0, 0.8, 0], scale: 1.2 }}
                   exit={{ opacity: 0 }}
                   transition={{ duration: 0.8, ease: "easeOut" }}
                   className="absolute inset-0 z-40 bg-blue-400 mix-blend-overlay flex items-center justify-center"
                >
                   <div className="text-white font-bold text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-calligraphy">
                       闪避!
                   </div>
                </motion.div>
             )}
           </AnimatePresence>

           {/* Role Badge */}
           <div className={`absolute top-0 left-0 px-1.5 py-0.5 text-[9px] font-bold text-white rounded-br shadow-sm ${player.role === 'Lord' ? 'bg-yellow-700' : 'bg-blue-700'}`}>
               {player.role === 'Lord' ? '主公' : '反贼'}
           </div>
           
           {/* Injured Vignette */}
           {player.hp < player.maxHp && (
             <div className="absolute inset-0 bg-gradient-to-t from-red-900/40 to-transparent pointer-events-none" />
           )}
        </div>
        
        {/* Name Label */}
        <div className="bg-black/80 text-stone-200 text-xs px-3 py-1 rounded-b border-x border-b border-stone-700/50 shadow -mt-1 z-10 font-bold tracking-wide">
            {player.character.name}
        </div>
        
        {/* HP Bar */}
        {renderHp()}
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-2 gap-2 shrink-0 self-center">
          {renderEquipSlot(<Sword size={16} />, EquipType.WEAPON, "武器")}
          {renderEquipSlot(<Shield size={16} />, EquipType.ARMOR, "防具")}
          {renderEquipSlot(<MoveDown size={16} />, EquipType.DEF_HORSE, "+1马")}
          {renderEquipSlot(<MoveUp size={16} />, EquipType.OFF_HORSE, "-1马")}
      </div>

      {/* Divider */}
      <div className="w-px bg-white/10 self-stretch mx-2 hidden md:block"></div>

      {/* Hand Cards Area */}
      <div className={`flex-1 flex ${isEnemy ? 'justify-end pr-2' : 'justify-start pl-2'} relative h-36 md:h-40 items-center`}>
        <div className="flex -space-x-6 md:-space-x-9 hover:space-x-0 transition-all duration-500 p-2 perspective-1000 w-full overflow-visible">
            <AnimatePresence mode='popLayout'>
                {player.hand.map((card, index) => (
                    <motion.div 
                        layout
                        key={card.id} 
                        initial={{ opacity: 0, y: isEnemy ? -20 : 50, scale: 0.8 }} 
                        animate={{ 
                            opacity: 1, 
                            y: 0, 
                            scale: 1, 
                            rotate: 0,
                            zIndex: index 
                        }}
                        exit={{ 
                            opacity: 0, 
                            x: isEnemy ? -50 : 50, 
                            y: isEnemy ? -20 : -50, 
                            scale: 0.5,
                            rotate: 10,
                            transition: { duration: 0.3 } 
                        }}
                        whileHover={!isEnemy ? { 
                            y: -40, 
                            scale: 1.1, 
                            zIndex: 100, 
                            rotate: 0,
                            transition: { type: 'spring', stiffness: 400, damping: 15 }
                        } : undefined}
                        style={{ transformOrigin: "bottom center" }}
                        className={`relative ${isEnemy ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                        <CardComponent 
                            card={card}
                            isFaceUp={!isEnemy} 
                            onClick={() => !isEnemy && onCardClick && onCardClick(index)}
                            isSelected={!isEnemy && selectedCardIndices.includes(index)}
                            disabled={!isCurrentTurn && phase !== GamePhase.DISCARD && !isEnemy}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
            
            {player.hand.length === 0 && (
                <div className="text-stone-600 text-sm italic w-full text-center border-2 border-dashed border-stone-700/50 rounded-lg h-24 flex items-center justify-center">
                    无手牌
                </div>
            )}
        </div>
      </div>

    </div>
  );
};

export default PlayerArea;
