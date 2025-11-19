
import React, { useState, useEffect, useCallback } from 'react';
import { Player, GamePhase, Card, CardName, LogEntry, Character, Suit, CardType, EquipType } from './types';
import { CHARACTERS, generateDeck, shuffle, AVATAR_OPTIONS } from './constants';
import { getGeminiMove, getGeminiReaction } from './services/geminiService';
import { soundManager } from './services/soundService';
import PlayerArea from './components/PlayerArea';
import GameLog from './components/GameLog';
import { RefreshCw, ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CardComponent from './components/CardComponent';

// Initial Setup
const INITIAL_DECK = generateDeck();

const App: React.FC = () => {
  // -- State --
  const [deck, setDeck] = useState<Card[]>(INITIAL_DECK);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  
  const [player, setPlayer] = useState<Player | null>(null);
  const [aiPlayer, setAiPlayer] = useState<Player | null>(null);
  
  const [turn, setTurn] = useState<'player' | 'ai'>('player');
  const [phase, setPhase] = useState<GamePhase>(GamePhase.START);

  // Selection States
  const [selectionStage, setSelectionStage] = useState<'CHARACTER' | 'AVATAR'>('CHARACTER');
  const [tempSelectedChar, setTempSelectedChar] = useState<Character | null>(null);
  
  const [selectedCardIndices, setSelectedCardIndices] = useState<number[]>([]); 
  const [isUsingSkill, setIsUsingSkill] = useState(false); 
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [hasPlayedStrike, setHasPlayedStrike] = useState(false);

  // Audio State
  const [isMuted, setIsMuted] = useState(soundManager.isMuted);

  // Animation state for last played card
  const [lastPlayedCard, setLastPlayedCard] = useState<{card: Card, source: 'player' | 'ai'} | null>(null);
  const [dodgeEffect, setDodgeEffect] = useState<string | null>(null); 

  // -- Logging Helper --
  const addLog = useCallback((text: string, source: 'player' | 'ai' | 'system' = 'system') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36),
      text,
      source,
      timestamp: Date.now()
    }]);
  }, []);

  const toggleMute = () => {
      const muted = soundManager.toggleMute();
      setIsMuted(muted);
  };

  // Show played card animation and play sound
  const animateCardPlay = (card: Card, source: 'player' | 'ai') => {
      if (card.name === CardName.SHA || card.name === CardName.JUEDOU || card.name === CardName.NANMAN || card.name === CardName.WANJIAN) {
          soundManager.play('ATTACK');
      } else if (card.name === CardName.SHAN) {
          soundManager.play('DODGE');
      } else if (card.name === CardName.TAO) {
          soundManager.play('DRAW'); // Use Flip/Heal sound
      } else if (card.type === CardType.EQUIP) {
          soundManager.play('EQUIP');
      } else {
          soundManager.play('PLAY');
      }

      setLastPlayedCard({ card, source });
      setTimeout(() => {
          setLastPlayedCard(null);
      }, 1500);
  };

  const triggerDodgeEffect = (playerId: string) => {
      soundManager.play('DODGE');
      setDodgeEffect(playerId);
      setTimeout(() => setDodgeEffect(null), 1000);
  };

  // -- Game Flow Utilities --

  const performDraw = (target: 'player' | 'ai', count: number) => {
     soundManager.play('DRAW');
     let newDeck = [...deck];
     let newDiscard = [...discardPile];
     const drawn: Card[] = [];

     for(let i=0; i<count; i++) {
         if (newDeck.length === 0) {
             if (newDiscard.length === 0) break;
             newDeck = shuffle(newDiscard);
             newDiscard = [];
             addLog("牌堆重洗完成。", 'system');
         }
         drawn.push(newDeck.pop()!);
     }

     setDeck(newDeck);
     setDiscardPile(newDiscard);

     if (target === 'player') {
         setPlayer(p => p ? ({ ...p, hand: [...p.hand, ...drawn] }) : null);
     } else {
         setAiPlayer(p => p ? ({ ...p, hand: [...p.hand, ...drawn] }) : null);
     }
     return drawn;
  };

  const handleCharacterSelect = (char: Character) => {
      setTempSelectedChar(char);
      setSelectionStage('AVATAR');
  };

  const startGame = (char: Character, avatarUrl?: string) => {
    // soundManager.playBGM(); // Optional: Add background music if available
    const initialDeck = shuffle(generateDeck());
    const p1Cards = initialDeck.slice(0, 4);
    const p2Cards = initialDeck.slice(4, 8);
    const remainingDeck = initialDeck.slice(8);

    setDeck(remainingDeck);
    setDiscardPile([]);
    setLogs([]);

    const playerChar = { ...char, avatarUrl: avatarUrl || char.avatarUrl };

    setPlayer({
      id: 'player',
      character: playerChar,
      hp: char.maxHp,
      maxHp: char.maxHp,
      hand: p1Cards,
      equips: {},
      role: 'Lord',
      flags: {}
    });

    const aiChar = CHARACTERS.filter(c => c.id !== char.id)[Math.floor(Math.random() * (CHARACTERS.length - 1))];
    setAiPlayer({
      id: 'ai',
      character: aiChar,
      hp: aiChar.maxHp,
      maxHp: aiChar.maxHp,
      hand: p2Cards,
      equips: {},
      role: 'Rebel',
      flags: {}
    });

    setTurn('player');
    setPhase(GamePhase.DRAW);
    addLog(`游戏开始！你选择了 ${char.name}。对手是 ${aiChar.name}。`);
  };

  // -- Phases --

  const startTurn = useCallback(() => {
    setHasPlayedStrike(false);
    setIsUsingSkill(false);
    setPlayer(p => p ? ({...p, flags: {}}) : null);
    setAiPlayer(p => p ? ({...p, flags: {}}) : null);
    setPhase(GamePhase.DRAW);
  }, []);

  useEffect(() => {
    if (phase === GamePhase.DRAW && player && aiPlayer) {
      const timer = setTimeout(() => {
        const currentPlayer = turn === 'player' ? player : aiPlayer;
        addLog(`${turn === 'player' ? '你的' : 'AI'} 摸牌阶段。`, turn);
        
        const drawCount = currentPlayer.character.id === 'liubei' ? 3 : 2;
        if (currentPlayer.character.id === 'liubei') {
            addLog(`技能【仁德】：${currentPlayer.name} 多摸了一张牌！`, turn);
            soundManager.play('SKILL');
        }

        performDraw(turn, drawCount);
        setPhase(GamePhase.PLAY);
      }, 1000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, turn]);

  useEffect(() => {
    if (turn === 'ai' && phase === GamePhase.PLAY && aiPlayer && player) {
      const performAITurn = async () => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const decision = await getGeminiMove(aiPlayer, player, hasPlayedStrike);
        
        if (decision.actionType === 'END_TURN') {
            addLog(`AI 结束回合。思路：${decision.reasoning}`, 'ai');
            setPhase(GamePhase.DISCARD);
        } else if (decision.actionType === 'PLAY' && typeof decision.cardIndex === 'number') {
            addLog(`AI 出牌。思路：${decision.reasoning}`, 'ai');
            await handleCardEffect(decision.cardIndex, 'ai');
        }
      };
      performAITurn();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, phase, aiPlayer, player, hasPlayedStrike]); 

  useEffect(() => {
    if (phase === GamePhase.DISCARD) {
      const currentPlayer = turn === 'player' ? player : aiPlayer;
      if (!currentPlayer) return;

      const excess = currentPlayer.hand.length - currentPlayer.hp;
      if (excess <= 0) {
        endTurn();
      } else {
        if (turn === 'ai') {
          setTimeout(() => {
            const cardsToDiscard = currentPlayer.hand.slice(0, excess);
            setDiscardPile(prev => [...prev, ...cardsToDiscard]);
            setAiPlayer(prev => prev ? ({...prev, hand: prev.hand.slice(excess)}) : null);
            soundManager.play('DISCARD');
            addLog(`AI 弃置了 ${excess} 张牌。`, 'ai');
            endTurn();
          }, 1000);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const endTurn = () => {
    setTurn(prev => prev === 'player' ? 'ai' : 'player');
    addLog("--- 切换回合 ---", 'system');
    startTurn();
  };

  // -- Core Gameplay Mechanics --

  const resolveDamage = (target: 'player' | 'ai', amount: number, sourceCard?: Card) => {
    soundManager.play('DAMAGE');
    if (target === 'player') {
      setPlayer(prev => {
        if (!prev) return null;
        const newHp = prev.hp - amount;
        addLog(`你受到了 ${amount} 点伤害！剩余体力：${newHp}`, 'ai');
        
        if (prev.character.id === 'caocao' && sourceCard) {
            setTimeout(() => handleCaoCaoSkill('player', sourceCard), 500);
        }

        if (newHp <= 0) checkGameOver('ai');
        return { ...prev, hp: newHp };
      });
    } else {
      setAiPlayer(prev => {
        if (!prev) return null;
        const newHp = prev.hp - amount;
        addLog(`AI 受到了 ${amount} 点伤害！剩余体力：${newHp}`, 'player');

        if (prev.character.id === 'caocao' && sourceCard) {
             setTimeout(() => handleCaoCaoSkill('ai', sourceCard), 500);
        }

        if (newHp <= 0) checkGameOver('player');
        return { ...prev, hp: newHp };
      });
    }
  };

  const handleCaoCaoSkill = (role: 'player' | 'ai', card: Card) => {
      soundManager.play('SKILL');
      addLog(`技能【奸雄】：曹操获得了造成伤害的牌！`, role);
      setDiscardPile(prev => prev.filter(c => c.id !== card.id));
      
      if (role === 'player') {
          setPlayer(p => p ? ({...p, hand: [...p.hand, card]}) : null);
      } else {
          setAiPlayer(p => p ? ({...p, hand: [...p.hand, card]}) : null);
      }
  };

  const checkGameOver = (winnerId: 'player' | 'ai') => {
    setPhase(GamePhase.GAMEOVER);
    if (winnerId === 'player') soundManager.play('WIN');
    else soundManager.play('LOSE');
    addLog(`游戏结束！ ${winnerId === 'player' ? '你赢了！' : 'AI 获胜！'}`, 'system');
  };

  const performBaGuaCheck = (defender: Player): boolean => {
      if (!defender.equips.armor || defender.equips.armor.name !== CardName.BAGUA_ZHEN) return false;
      
      soundManager.play('EQUIP'); // Trigger sound
      const isRed = Math.random() > 0.5; // 50% chance
      addLog(`【八卦阵】判定：${isRed ? '红色 (成功)' : '黑色 (失败)'}`, 'system');
      if (isRed) {
          triggerDodgeEffect(defender.id);
      }
      return isRed;
  };

  const handleCardEffect = async (cardIndex: number, actor: 'player' | 'ai') => {
    const actorData = actor === 'player' ? player : aiPlayer;
    const targetData = actor === 'player' ? aiPlayer : player;
    if (!actorData || !targetData) return;

    const card = actorData.hand[cardIndex];
    
    let effectiveCardName = card.name;
    let isGuanYuStrike = false;
    if (actorData.character.id === 'guanyu' && (card.suit === Suit.HEART || card.suit === Suit.DIAMOND)) {
        if (card.name === CardName.SHAN || card.name === CardName.GUOHE || card.type === CardType.EQUIP) {
            effectiveCardName = CardName.SHA;
            isGuanYuStrike = true;
        } else if (card.name === CardName.TAO) {
            if (actorData.hp < actorData.maxHp) {
                effectiveCardName = CardName.TAO; 
            } else {
                effectiveCardName = CardName.SHA; 
                isGuanYuStrike = true;
            }
        }
    }

    // --- EQUIPMENT LOGIC ---
    if (card.type === CardType.EQUIP && !isGuanYuStrike) {
        animateCardPlay(card, actor);
        const equipType = card.subtype!;
        const oldEquip = actorData.equips[equipType];
        
        const newHand = actorData.hand.filter((_, i) => i !== cardIndex);
        
        const newDiscard = [...discardPile];
        if (oldEquip) newDiscard.push(oldEquip);
        
        const newEquips = { ...actorData.equips, [equipType]: card };

        if (actor === 'player') {
            setPlayer(prev => prev ? ({...prev, hand: newHand, equips: newEquips}) : null);
            setSelectedCardIndices([]);
        } else {
            setAiPlayer(prev => prev ? ({...prev, hand: newHand, equips: newEquips}) : null);
        }
        setDiscardPile(newDiscard);
        addLog(`${actor === 'player' ? '你' : 'AI'} 装备了 [${card.name}]`, actor);
        return;
    }

    animateCardPlay(card, actor);
    const newHand = actorData.hand.filter((_, i) => i !== cardIndex);
    setDiscardPile(prev => [...prev, card]);
    
    if (actor === 'player') {
      setPlayer(prev => prev ? ({ ...prev, hand: newHand }) : null);
      setSelectedCardIndices([]);
    } else {
      setAiPlayer(prev => prev ? ({ ...prev, hand: newHand }) : null);
    }

    if (isGuanYuStrike) {
        soundManager.play('SKILL');
        addLog(`${actor === 'player' ? '你' : 'AI'} 发动技能【武圣】！`, actor);
    } else {
        addLog(`${actor === 'player' ? '你' : 'AI'} 打出了 [${card.name}]`, actor);
    }

    setTimeout(async () => {
        switch (effectiveCardName) {
        case CardName.SHA: 
            setHasPlayedStrike(true);
            if (performBaGuaCheck(targetData)) {
                addLog(`${actor === 'player' ? 'AI' : '你'} 的八卦阵生效，视为出闪！`, 'system');
                break; 
            }

            const dodgeReaction = await getGeminiReaction(targetData, CardName.SHA);
            if (dodgeReaction.shouldUseCard) {
                const dodgeCard = targetData.hand[dodgeReaction.cardIndex];
                animateCardPlay(dodgeCard, actor === 'player' ? 'ai' : 'player');
                addLog(`${actor === 'player' ? 'AI' : '你'} 打出 [${dodgeCard.name}] 闪避了攻击！`, actor === 'player' ? 'ai' : 'player');
                
                triggerDodgeEffect(targetData.id);

                if (actor === 'player') {
                    setAiPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==dodgeReaction.cardIndex)}) : null);
                } else {
                    setPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==dodgeReaction.cardIndex)}) : null);
                }
                setDiscardPile(prev => [...prev, dodgeCard]);
            } else {
                resolveDamage(actor === 'player' ? 'ai' : 'player', 1, card);
            }
            break;

        case CardName.TAO: 
            if (actor === 'player') {
                setPlayer(prev => prev ? ({ ...prev, hp: Math.min(prev.hp + 1, prev.maxHp) }) : null);
            } else {
                setAiPlayer(prev => prev ? ({ ...prev, hp: Math.min(prev.hp + 1, prev.maxHp) }) : null);
            }
            addLog(`${actor === 'player' ? '你' : 'AI'} 恢复了 1 点体力。`, actor);
            break;
            
        case CardName.WUZHONG: 
            addLog(`${actor === 'player' ? '你' : 'AI'} 摸了 2 张牌。`, actor);
            performDraw(actor, 2);
            break;

        case CardName.JUEDOU: 
            addLog("决斗开始！(目标受到1点伤害)", actor);
            resolveDamage(actor === 'player' ? 'ai' : 'player', 1, card);
            break;

        case CardName.NANMAN:
            addLog("南蛮入侵！请出【杀】。", actor);
            const shaReaction = await getGeminiReaction(targetData, CardName.JUEDOU); 
            if (shaReaction.shouldUseCard) {
                 const shaCard = targetData.hand[shaReaction.cardIndex];
                 animateCardPlay(shaCard, actor === 'player' ? 'ai' : 'player');
                 addLog(`响应南蛮入侵，打出了 [${shaCard.name}]`, actor === 'player' ? 'ai' : 'player');
                 if (actor === 'player') {
                    setAiPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==shaReaction.cardIndex)}) : null);
                 } else {
                    setPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==shaReaction.cardIndex)}) : null);
                 }
                 setDiscardPile(prev => [...prev, shaCard]);
            } else {
                 resolveDamage(actor === 'player' ? 'ai' : 'player', 1, card);
            }
            break;
        
        case CardName.WANJIAN:
            addLog("万箭齐发！请出【闪】。", actor);
            if (performBaGuaCheck(targetData)) {
                addLog("八卦阵生效，视为出闪！", 'system');
                break;
            }
            const shanReaction = await getGeminiReaction(targetData, CardName.SHA);
             if (shanReaction.shouldUseCard) {
                 const shanCard = targetData.hand[shanReaction.cardIndex];
                 animateCardPlay(shanCard, actor === 'player' ? 'ai' : 'player');
                 addLog(`响应万箭齐发，打出了 [${shanCard.name}]`, actor === 'player' ? 'ai' : 'player');
                 triggerDodgeEffect(targetData.id);
                 
                 if (actor === 'player') {
                    setAiPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==shanReaction.cardIndex)}) : null);
                 } else {
                    setPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_,i)=>i!==shanReaction.cardIndex)}) : null);
                 }
                 setDiscardPile(prev => [...prev, shanCard]);
            } else {
                 resolveDamage(actor === 'player' ? 'ai' : 'player', 1, card);
            }
            break;

        case CardName.GUOHE:
            if (targetData.hand.length > 0 || Object.keys(targetData.equips).length > 0) {
                const hasEquips = Object.keys(targetData.equips).length > 0;
                if (hasEquips && Math.random() > 0.5) {
                     const equipKeys = Object.keys(targetData.equips) as EquipType[];
                     const targetKey = equipKeys[Math.floor(Math.random() * equipKeys.length)];
                     const equip = targetData.equips[targetKey];
                     if (equip) {
                         const newEquips = {...targetData.equips};
                         delete newEquips[targetKey];
                         if (actor === 'player') setAiPlayer(p => p ? ({...p, equips: newEquips}) : null);
                         else setPlayer(p => p ? ({...p, equips: newEquips}) : null);
                         
                         setDiscardPile(prev => [...prev, equip]);
                         addLog(`弃置了装备 [${equip.name}]`, actor);
                     }
                } else if (targetData.hand.length > 0) {
                    const randIdx = Math.floor(Math.random() * targetData.hand.length);
                    const removedCard = targetData.hand[randIdx];
                    if (actor === 'player') {
                        setAiPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_, i) => i !== randIdx)}) : null);
                    } else {
                        setPlayer(prev => prev ? ({...prev, hand: prev.hand.filter((_, i) => i !== randIdx)}) : null);
                    }
                    setDiscardPile(prev => [...prev, removedCard]);
                    addLog(`弃置了手牌 [${removedCard.name}]`, actor);
                }
            } else {
                addLog("目标空空如也！", 'system');
            }
            break;

        default:
            addLog(`[${card.name}] 的效果尚未实装。`, 'system');
        }
    }, 500);
  };

  // -- UI Interactions --

  const onPlayerCardClick = (index: number) => {
    if (turn !== 'player') return;

    if (phase === GamePhase.DISCARD) {
      const card = player!.hand[index];
      setDiscardPile(prev => [...prev, card]);
      const newHand = player!.hand.filter((_, i) => i !== index);
      setPlayer(prev => prev ? ({...prev, hand: newHand}) : null);
      
      const currentExcess = newHand.length - player!.hp;
      if (currentExcess <= 0) {
          soundManager.play('DISCARD');
          endTurn();
      } else {
          soundManager.play('DISCARD'); // Sound on discard selection
      }
      return;
    }

    if (phase !== GamePhase.PLAY) return;
    
    const card = player!.hand[index];

    if (isUsingSkill && player?.character.id === 'sunquan') {
        if (selectedCardIndices.includes(index)) {
            setSelectedCardIndices(prev => prev.filter(i => i !== index));
        } else {
            setSelectedCardIndices(prev => [...prev, index]);
        }
        return;
    }
    
    const canGuanYuStrike = player?.character.id === 'guanyu' && (card.suit === Suit.HEART || card.suit === Suit.DIAMOND);

    if (card.type !== CardType.EQUIP) {
        if (card.name === CardName.SHAN && !canGuanYuStrike) {
            addLog("不能主动打出【闪】。", 'system');
            return;
        }
        
        if ((card.name === CardName.SHA || (canGuanYuStrike && card.name !== CardName.TAO && card.name !== CardName.WUZHONG)) && hasPlayedStrike) {
             const hasZhugeNu = player?.equips.weapon?.name === CardName.ZHUGE_NU;
             if (!hasZhugeNu) {
                 addLog("本回合你已经出过【杀】了。", 'system');
                 return;
             }
        }
    }

    if (selectedCardIndices.includes(index)) {
      handleCardEffect(index, 'player');
    } else {
      setSelectedCardIndices([index]);
    }
  };

  const handleSunQuanSkill = () => {
      if (!player || selectedCardIndices.length === 0) return;
      
      soundManager.play('SKILL');

      const numCards = selectedCardIndices.length;
      const sortedIndices = [...selectedCardIndices].sort((a, b) => b - a);
      let newHand = [...player.hand];
      const discarded: Card[] = [];
      
      sortedIndices.forEach(idx => {
          discarded.push(newHand[idx]);
          newHand.splice(idx, 1);
      });

      setDiscardPile(prev => [...prev, ...discarded]);
      setPlayer(prev => prev ? ({...prev, hand: newHand, flags: {...prev.flags, zhiheng: true}}) : null);
      
      addLog(`技能【制衡】：你交换了 ${numCards} 张手牌。`);
      performDraw('player', numCards);
      
      setIsUsingSkill(false);
      setSelectedCardIndices([]);
  };


  // -- Rendering --

  if (phase === GamePhase.START) {
    return (
      <div className="min-h-screen bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] bg-stone-900 flex items-center justify-center p-4">
        <div className="bg-stone-800/90 p-8 rounded-2xl shadow-2xl max-w-2xl w-full border border-yellow-700 text-center">
          <h1 className="text-5xl text-yellow-500 font-calligraphy mb-4">Gemini 三国杀</h1>
          
          {selectionStage === 'CHARACTER' ? (
            <>
              <p className="text-stone-400 mb-8">选择你的武将</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {CHARACTERS.map(char => (
                  <div 
                    key={char.id} 
                    onClick={() => handleCharacterSelect(char)}
                    className="cursor-pointer group hover:scale-105 transition-transform"
                  >
                    <div className="rounded-lg overflow-hidden border-2 border-stone-600 group-hover:border-yellow-500 relative aspect-square">
                      <img src={char.avatarUrl} alt={char.name} className="w-full h-full object-cover" />
                      <div className="absolute bottom-0 w-full bg-black/70 text-white text-xs py-1">
                        {char.name}
                      </div>
                    </div>
                    <p className="text-stone-400 text-xs mt-1 h-8">{char.skillName}: {char.skillDescription}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4 px-2">
                 <button 
                    onClick={() => setSelectionStage('CHARACTER')}
                    className="text-stone-400 hover:text-yellow-500 flex items-center gap-1 text-sm"
                 >
                    <ArrowLeft size={16} /> 返回
                 </button>
                 <p className="text-stone-200 font-bold">选择 {tempSelectedChar?.name} 的形象</p>
                 <div className="w-8"></div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                 {tempSelectedChar && AVATAR_OPTIONS[tempSelectedChar.id]?.map((url, idx) => (
                     <div 
                        key={idx}
                        onClick={() => tempSelectedChar && startGame(tempSelectedChar, url)}
                        className="cursor-pointer group hover:scale-105 transition-transform"
                     >
                        <div className="rounded-full overflow-hidden border-4 border-stone-600 group-hover:border-yellow-400 relative w-32 h-32 mx-auto bg-stone-700">
                           <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-stone-500 text-xs mt-2 group-hover:text-yellow-500">造型 {idx + 1}</p>
                     </div>
                 ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (phase === GamePhase.GAMEOVER) {
    return (
        <div className="min-h-screen bg-stone-900 flex items-center justify-center">
             <div className="text-center">
                 <h1 className="text-6xl text-red-600 font-calligraphy mb-6">游戏结束</h1>
                 <button 
                    onClick={() => {
                        setPhase(GamePhase.START);
                        setSelectionStage('CHARACTER');
                    }}
                    className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-black font-bold rounded"
                 >
                     再来一局
                 </button>
             </div>
        </div>
    )
  }

  return (
    <div className="h-screen w-screen bg-[#1c1917] overflow-hidden flex flex-col relative selection:bg-yellow-900 selection:text-yellow-100">
      
      {/* Top Bar Info */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 pointer-events-none">
         <div className="flex gap-4 bg-black/40 backdrop-blur rounded-full px-6 py-2 border border-white/5 text-stone-400 text-sm shadow-lg pointer-events-auto">
            <span className="flex items-center gap-2"><RefreshCw size={14} /> 牌堆: <span className="text-white font-bold">{deck.length}</span></span>
            <span className="w-px bg-white/10 h-4 self-center"></span>
            <span>弃牌: <span className="text-white font-bold">{discardPile.length}</span></span>
            <span className="w-px bg-white/10 h-4 self-center"></span>
            
            {/* Mute Button */}
            <button onClick={toggleMute} className="flex items-center gap-2 hover:text-yellow-500 transition-colors">
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                {isMuted ? '静音' : '音效'}
            </button>
         </div>
         <div className={`px-6 py-2 rounded-full backdrop-blur border shadow-lg text-sm font-bold tracking-wide transition-colors duration-500 ${turn === 'player' ? 'bg-yellow-900/40 border-yellow-500/30 text-yellow-500' : 'bg-red-900/40 border-red-500/30 text-red-400'}`}>
             {turn === 'player' ? "—— 你的回合 ——" : "AI 思考中..."}
         </div>
      </div>

      {/* Battle Area */}
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full h-full p-4 pt-16 gap-4 relative">
        
        {/* AI Player (Top) */}
        <div className="flex justify-center min-h-[180px]">
            {aiPlayer && (
            <PlayerArea 
                player={aiPlayer} 
                isCurrentTurn={turn === 'ai'}
                phase={phase}
                isEnemy={true}
                showDodgeEffect={dodgeEffect === aiPlayer.id}
            />
            )}
        </div>

        {/* Center Zone (Log & Messages) */}
        <div className="flex-1 flex items-center justify-center relative pointer-events-none">
             {turn === 'ai' && phase === GamePhase.PLAY && (
                 <div className="absolute top-4 z-10 bg-black/50 px-6 py-2 rounded-full text-yellow-200 animate-pulse">
                     对手正在思考...
                 </div>
             )}
             
             {/* ANIMATED PLAYED CARD DISPLAY */}
             <AnimatePresence>
               {lastPlayedCard && (
                 <motion.div
                    initial={{ scale: 0.5, opacity: 0, y: lastPlayedCard.source === 'player' ? 100 : -100 }}
                    animate={{ scale: 1.5, opacity: 1, y: 0 }}
                    exit={{ scale: 2, opacity: 0 }}
                    transition={{ type: "spring", duration: 0.5 }}
                    className="absolute z-50"
                 >
                     <div className="relative">
                        <CardComponent card={lastPlayedCard.card} isFaceUp={true} />
                        <div className="absolute -top-4 -right-4 bg-red-600 text-white text-xs px-2 py-1 rounded font-bold shadow">
                            {lastPlayedCard.source === 'player' ? '打出' : '对手打出'}
                        </div>
                     </div>
                 </motion.div>
               )}
             </AnimatePresence>

             <div className="w-full max-w-2xl pointer-events-auto">
                 <GameLog logs={logs} />
             </div>
        </div>

        {/* Human Player (Bottom) */}
        {player && (
          <div className="flex flex-col gap-2">
             <PlayerArea 
               player={player}
               isCurrentTurn={turn === 'player'}
               onCardClick={onPlayerCardClick}
               selectedCardIndices={selectedCardIndices}
               phase={phase}
               showDodgeEffect={dodgeEffect === player.id}
             />
             
             {/* Action Bar */}
             <div className="h-12 flex justify-center items-center gap-4">
                 {turn === 'player' && phase === GamePhase.PLAY && (
                    <>
                        {/* Sun Quan Skill Button */}
                        {player.character.id === 'sunquan' && !player.flags.zhiheng && (
                           <button 
                               onClick={() => {
                                   setIsUsingSkill(!isUsingSkill);
                                   setSelectedCardIndices([]);
                               }}
                               className={`
                                   flex items-center gap-2 px-4 py-2 rounded font-bold text-xs
                                   ${isUsingSkill ? 'bg-yellow-600 text-black border-yellow-400' : 'bg-stone-800/80 text-stone-300 border-stone-600 hover:bg-stone-700'}
                               `}
                           >
                               <RefreshCw size={14} />
                               {isUsingSkill ? '取消制衡' : '发动制衡'}
                           </button>
                        )}

                        {/* Sun Quan Confirm Button */}
                        {isUsingSkill && (
                            <button
                                onClick={handleSunQuanSkill}
                                disabled={selectedCardIndices.length === 0}
                                className="bg-yellow-600 text-black px-4 py-2 rounded font-bold shadow-lg disabled:opacity-50"
                            >
                                确认交换 ({selectedCardIndices.length})
                            </button>
                        )}

                        {/* Normal Actions (Hidden if using skill) */}
                        {!isUsingSkill && (
                            <>
                                {selectedCardIndices.length === 1 && (
                                <div className="text-stone-300 animate-bounce">
                                    再次点击以打出 <b>{player.hand[selectedCardIndices[0]].name}</b>
                                </div>
                                )}
                                <button 
                                onClick={() => {
                                    setPhase(GamePhase.DISCARD);
                                }}
                                className="bg-stone-700 hover:bg-stone-600 text-white px-6 py-2 rounded border border-stone-500 shadow-lg active:transform active:scale-95"
                                >
                                结束回合
                                </button>
                            </>
                        )}
                    </>
                 )}
                 
                 {phase === GamePhase.DISCARD && turn === 'player' && (
                     <div className="text-red-400 font-bold">
                         请弃置手牌（还需弃置 {Math.max(0, player.hand.length - player.hp)} 张）
                     </div>
                 )}
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;
