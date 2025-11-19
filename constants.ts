import { Card, CardName, CardType, Character, Suit, EquipType } from './types';

export const CHARACTERS: Character[] = [
  {
    id: 'liubei',
    name: '刘备',
    title: '乱世仁君',
    maxHp: 4,
    avatarUrl: 'https://aistudiocdn.com/dataset/sanguosha/liubei.jpg', 
    skillName: '仁德',
    skillDescription: '摸牌阶段可以多摸一张牌。',
  },
  {
    id: 'caocao',
    name: '曹操',
    title: '魏武帝',
    maxHp: 4,
    avatarUrl: 'https://aistudiocdn.com/dataset/sanguosha/caocao.jpg',
    skillName: '奸雄',
    skillDescription: '当你受到伤害时，你可以获得对你造成伤害的那张牌。',
  },
  {
    id: 'sunquan',
    name: '孙权',
    title: '年轻的贤君',
    maxHp: 4,
    avatarUrl: 'https://aistudiocdn.com/dataset/sanguosha/sunquan.jpg',
    skillName: '制衡',
    skillDescription: '出牌阶段限一次，你可以弃置任意数量的牌，然后摸等量的牌。',
  },
  {
    id: 'guanyu',
    name: '关羽',
    title: '武圣',
    maxHp: 4,
    avatarUrl: 'https://aistudiocdn.com/dataset/sanguosha/guanyu.jpg',
    skillName: '武圣',
    skillDescription: '你可以将你的红色牌当【杀】使用。',
  }
];

// Reverting to Seed photos for reliability in this demo
const SEED_URLS = {
    liubei: 'https://picsum.photos/seed/liubei/200/200',
    caocao: 'https://picsum.photos/seed/caocao/200/200',
    sunquan: 'https://picsum.photos/seed/sunquan/200/200',
    guanyu: 'https://picsum.photos/seed/guanyu/200/200',
};

CHARACTERS.forEach(c => {
    c.avatarUrl = SEED_URLS[c.id as keyof typeof SEED_URLS];
});

export const AVATAR_OPTIONS: Record<string, string[]> = {
  liubei: [
    'https://picsum.photos/seed/liubei/200/200',
    'https://picsum.photos/seed/liubei_warrior/200/200',
    'https://picsum.photos/seed/liubei_king/200/200',
    'https://picsum.photos/seed/liubei_young/200/200',
  ],
  caocao: [
    'https://picsum.photos/seed/caocao/200/200',
    'https://picsum.photos/seed/caocao_dark/200/200',
    'https://picsum.photos/seed/caocao_smile/200/200',
    'https://picsum.photos/seed/caocao_angry/200/200',
  ],
  sunquan: [
    'https://picsum.photos/seed/sunquan/200/200',
    'https://picsum.photos/seed/sunquan_tiger/200/200',
    'https://picsum.photos/seed/sunquan_beard/200/200',
    'https://picsum.photos/seed/sunquan_old/200/200',
  ],
  guanyu: [
    'https://picsum.photos/seed/guanyu/200/200',
    'https://picsum.photos/seed/guanyu_god/200/200',
    'https://picsum.photos/seed/guanyu_horse/200/200',
    'https://picsum.photos/seed/guanyu_beard/200/200',
  ]
};

const createCard = (name: CardName, type: CardType, suit: Suit, rank: string, val: number, desc: string, subtype?: EquipType, equipStat?: number): Omit<Card, 'id'> => ({
  name, type, suit, rank, value: val, description: desc, subtype, equipStat
});

const BASE_DECK_TEMPLATE: Omit<Card, 'id'>[] = [
  // --- Basic ---
  createCard(CardName.SHA, CardType.BASIC, Suit.SPADE, '7', 7, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.SPADE, '8', 8, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.SPADE, '8', 8, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.SPADE, '9', 9, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.SPADE, '10', 10, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.CLUB, '2', 2, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.CLUB, '3', 3, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.CLUB, '4', 4, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.HEART, '10', 10, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),
  createCard(CardName.SHA, CardType.BASIC, Suit.DIAMOND, 'K', 13, '出牌阶段，对攻击范围内的一名角色使用，造成1点伤害。'),

  createCard(CardName.SHAN, CardType.BASIC, Suit.DIAMOND, '2', 2, '抵消一张【杀】。'),
  createCard(CardName.SHAN, CardType.BASIC, Suit.DIAMOND, '2', 2, '抵消一张【杀】。'),
  createCard(CardName.SHAN, CardType.BASIC, Suit.DIAMOND, '3', 3, '抵消一张【杀】。'),
  createCard(CardName.SHAN, CardType.BASIC, Suit.HEART, '2', 2, '抵消一张【杀】。'),
  createCard(CardName.SHAN, CardType.BASIC, Suit.HEART, 'K', 13, '抵消一张【杀】。'),

  createCard(CardName.TAO, CardType.BASIC, Suit.HEART, '3', 3, '出牌阶段，为自己回复1点体力；或在濒死时使用。'),
  createCard(CardName.TAO, CardType.BASIC, Suit.HEART, '4', 4, '出牌阶段，为自己回复1点体力；或在濒死时使用。'),
  createCard(CardName.TAO, CardType.BASIC, Suit.HEART, 'Q', 12, '出牌阶段，为自己回复1点体力；或在濒死时使用。'),
  createCard(CardName.TAO, CardType.BASIC, Suit.DIAMOND, 'Q', 12, '出牌阶段，为自己回复1点体力；或在濒死时使用。'),

  // --- Scrolls ---
  createCard(CardName.JUEDOU, CardType.SCROLL, Suit.SPADE, 'A', 1, '出牌阶段，对一名其他角色使用。由其开始，双方轮流打出一张【杀】，直到没打出的角色受到1点伤害。'),
  createCard(CardName.JUEDOU, CardType.SCROLL, Suit.DIAMOND, 'A', 1, '出牌阶段，对一名其他角色使用。由其开始，双方轮流打出一张【杀】，直到没打出的角色受到1点伤害。'),
  createCard(CardName.GUOHE, CardType.SCROLL, Suit.SPADE, '3', 3, '出牌阶段，弃置一名其他角色区域里的一张牌。'),
  createCard(CardName.GUOHE, CardType.SCROLL, Suit.SPADE, '4', 4, '出牌阶段，弃置一名其他角色区域里的一张牌。'),
  createCard(CardName.GUOHE, CardType.SCROLL, Suit.CLUB, '3', 3, '出牌阶段，弃置一名其他角色区域里的一张牌。'),
  createCard(CardName.WUZHONG, CardType.SCROLL, Suit.HEART, '7', 7, '出牌阶段，对你使用，摸两张牌。'),
  createCard(CardName.WUZHONG, CardType.SCROLL, Suit.HEART, '8', 8, '出牌阶段，对你使用，摸两张牌。'),
  createCard(CardName.WUZHONG, CardType.SCROLL, Suit.HEART, '9', 9, '出牌阶段，对你使用，摸两张牌。'),
  
  createCard(CardName.NANMAN, CardType.SCROLL, Suit.SPADE, '7', 7, '出牌阶段，对所有其他角色使用。每名目标角色需打出一张【杀】，否则受到1点伤害。'),
  createCard(CardName.NANMAN, CardType.SCROLL, Suit.SPADE, 'K', 13, '出牌阶段，对所有其他角色使用。每名目标角色需打出一张【杀】，否则受到1点伤害。'),
  createCard(CardName.NANMAN, CardType.SCROLL, Suit.CLUB, '7', 7, '出牌阶段，对所有其他角色使用。每名目标角色需打出一张【杀】，否则受到1点伤害。'),
  
  createCard(CardName.WANJIAN, CardType.SCROLL, Suit.HEART, 'A', 1, '出牌阶段，对所有其他角色使用。每名目标角色需打出一张【闪】，否则受到1点伤害。'),

  // --- Equipment ---
  createCard(CardName.ZHUGE_NU, CardType.EQUIP, Suit.CLUB, 'A', 1, '武器：攻击范围1，你使用【杀】无次数限制。', EquipType.WEAPON, 1),
  createCard(CardName.ZHUGE_NU, CardType.EQUIP, Suit.DIAMOND, 'A', 1, '武器：攻击范围1，你使用【杀】无次数限制。', EquipType.WEAPON, 1),
  createCard(CardName.QINGGANG, CardType.EQUIP, Suit.SPADE, '6', 6, '武器：攻击范围2，锁定技，你使用【杀】无视目标防具。', EquipType.WEAPON, 2),
  
  createCard(CardName.BAGUA_ZHEN, CardType.EQUIP, Suit.SPADE, '2', 2, '防具：每当你需要使用或打出一张【闪】时，你可以进行判定：若结果为红色，视为你使用或打出了一张【闪】。', EquipType.ARMOR),
  createCard(CardName.BAGUA_ZHEN, CardType.EQUIP, Suit.CLUB, '2', 2, '防具：每当你需要使用或打出一张【闪】时，你可以进行判定：若结果为红色，视为你使用或打出了一张【闪】。', EquipType.ARMOR),

  createCard(CardName.CHITU, CardType.EQUIP, Suit.HEART, '5', 5, '进攻马：你计算与其他角色的距离-1。', EquipType.OFF_HORSE, -1),
  createCard(CardName.DILU, CardType.EQUIP, Suit.CLUB, '5', 5, '防御马：其他角色计算与你的距离+1。', EquipType.DEF_HORSE, 1),
];

export const generateDeck = (): Card[] => {
  let fullDeck: Card[] = [];
  [...BASE_DECK_TEMPLATE].forEach((template, index) => {
    fullDeck.push({
      ...template,
      id: `card-${index}-${Date.now()}`,
    });
  });
  return shuffle(fullDeck);
};

export function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
  return array;
}