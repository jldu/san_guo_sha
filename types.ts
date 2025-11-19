export enum Suit {
  SPADE = '♠',
  HEART = '♥',
  CLUB = '♣',
  DIAMOND = '♦',
}

export enum CardType {
  BASIC = '基本牌',
  SCROLL = '锦囊牌',
  EQUIP = '装备牌',
}

export enum EquipType {
  WEAPON = 'weapon',
  ARMOR = 'armor',
  OFF_HORSE = 'off_horse', // -1
  DEF_HORSE = 'def_horse', // +1
}

export enum CardName {
  SHA = '杀', 
  SHAN = '闪', 
  TAO = '桃', 
  
  // Scrolls
  JUEDOU = '决斗', 
  GUOHE = '过河拆桥', 
  WUZHONG = '无中生有', 
  NANMAN = '南蛮入侵',
  WANJIAN = '万箭齐发',

  // Equipment
  ZHUGE_NU = '诸葛连弩',
  QINGGANG = '青釭剑',
  BAGUA_ZHEN = '八卦阵',
  CHITU = '赤兔', // -1
  DILU = '的卢', // +1
}

export interface Card {
  id: string;
  name: CardName;
  suit: Suit;
  rank: string; // A, 2-10, J, Q, K
  type: CardType;
  description: string;
  value: number; 
  subtype?: EquipType;
  equipStat?: number; // Range for weapon, distance for horse
}

export interface Character {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  avatarUrl: string;
  skillName: string;
  skillDescription: string;
}

export interface Player {
  id: 'player' | 'ai';
  character: Character;
  hp: number;
  maxHp: number;
  hand: Card[];
  equips: {
    [key in EquipType]?: Card;
  };
  role: 'Lord' | 'Rebel'; 
  flags: Record<string, boolean>; 
}

export enum GamePhase {
  START = 'START',
  DRAW = 'DRAW',
  PLAY = 'PLAY',
  DISCARD = 'DISCARD',
  GAMEOVER = 'GAMEOVER',
}

export interface LogEntry {
  id: string;
  text: string;
  source: 'player' | 'ai' | 'system';
  timestamp: number;
}

export interface AIAction {
  actionType: 'PLAY' | 'DISCARD' | 'END_TURN';
  cardIndex?: number; 
  targetId?: string; 
}