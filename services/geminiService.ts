import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIAction, Player, CardName, Suit, CardType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    actionType: {
      type: Type.STRING,
      enum: ['PLAY', 'DISCARD', 'END_TURN'],
      description: "采取的行动类型。PLAY（出牌/装备），DISCARD（弃牌），END_TURN（结束回合）。"
    },
    cardIndex: {
      type: Type.INTEGER,
      description: "手牌中要打出或弃置的卡牌索引。"
    },
    reasoning: {
      type: Type.STRING,
      description: "简短的中文战术理由。"
    }
  },
  required: ['actionType', 'reasoning']
};

export const getGeminiMove = async (
  aiPlayer: Player,
  humanPlayer: Player,
  hasPlayedStrike: boolean
): Promise<AIAction & { reasoning: string }> => {
  
  const handDesc = aiPlayer.hand.map((c, i) => `[${i}] ${c.name} (${c.suit}${c.rank}) ${c.type === CardType.EQUIP ? '- 装备' : ''}`).join(', ');
  const enemyState = `体力: ${humanPlayer.hp}/${humanPlayer.maxHp}, 手牌数: ${humanPlayer.hand.length}, 装备: ${Object.values(humanPlayer.equips).map(c => c?.name).join(',') || '无'}`;
  const myState = `体力: ${aiPlayer.hp}/${aiPlayer.maxHp}, 装备: ${Object.values(aiPlayer.equips).map(c => c?.name).join(',') || '无'}`;
  
  const canStrike = !hasPlayedStrike || aiPlayer.equips.weapon?.name === CardName.ZHUGE_NU;

  let specialRules = "";
  if (aiPlayer.character.id === 'guanyu') {
    specialRules += "特殊技能【武圣】：红色牌可当【杀】。\n";
  }
  if (aiPlayer.equips.weapon?.name === CardName.ZHUGE_NU) {
    specialRules += "装备【诸葛连弩】：你可以无限出【杀】。\n";
  }

  const prompt = `
    你正在玩《三国杀》卡牌游戏。
    你是AI玩家（${aiPlayer.character.name}）。对手是（${humanPlayer.character.name}）。

    当前状态：
    你的手牌：${handDesc}
    你的状态：${myState}
    对手状态：${enemyState}
    本回合是否已出过【杀】：${hasPlayedStrike ? '是' : '否'}
    是否可以继续出【杀】：${canStrike ? '是' : '否'}

    ${specialRules}

    行动指南：
    1. **装备牌**：如果手中有装备牌（如诸葛连弩、八卦阵、马），应优先装备（PLAY），除非你已经有更好的。
    2. **AOE锦囊**：【南蛮入侵】（对方需出杀）和【万箭齐发】（对方需出闪）是非常强力的攻击牌，建议优先使用。
    3. **单体锦囊**：【无中生有】优先使用；【过河拆桥】拆对手装备或手牌。
    4. **基本牌**：
       - 如果可以出【杀】（${canStrike}），则攻击。
       - 濒死或掉血多时用【桃】。
       - **切记**：【闪】通常不能主动打出，除非你是关羽。
    5. 如果没有可行操作，选择 END_TURN。
  `;

  try {
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.1
      }
    });

    const text = result.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIAction & { reasoning: string };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { actionType: 'END_TURN', reasoning: "AI连接错误，跳过回合" };
  }
};

export const getGeminiReaction = async (
  aiPlayer: Player,
  incomingCard: CardName
): Promise<{ shouldUseCard: boolean, cardIndex: number }> => {
    
    // Simple reaction logic for AI (Speed optimization)
    if (incomingCard === CardName.SHA || incomingCard === CardName.WANJIAN) {
        // Needs Dodge
        const index = aiPlayer.hand.findIndex(c => c.name === CardName.SHAN);
        return { shouldUseCard: index !== -1, cardIndex: index };
    }
    
    if (incomingCard === CardName.JUEDOU || incomingCard === CardName.NANMAN) {
        // Needs Strike
        if (aiPlayer.character.id === 'guanyu') {
             const index = aiPlayer.hand.findIndex(c => c.name === CardName.SHA || c.suit === Suit.HEART || c.suit === Suit.DIAMOND);
             return { shouldUseCard: index !== -1, cardIndex: index };
        }
        const index = aiPlayer.hand.findIndex(c => c.name === CardName.SHA);
        return { shouldUseCard: index !== -1, cardIndex: index };
    }

    return { shouldUseCard: false, cardIndex: -1 };
}