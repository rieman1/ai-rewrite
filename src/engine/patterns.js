// AIGC 常见句式特征和改写模式

// AI 生成文本常见的逻辑连接词/句式模板
export const aigcPatterns = [
  // 典型的 AI 逻辑连接词（过度使用）
  { pattern: /首先[，,]/g, suggestions: ['第一，', '先看', '开头先谈', '从'] },
  { pattern: /其次[，,]/g, suggestions: ['接着，', '再来看', '然后，', '进一步地，'] },
  { pattern: /最后[，,]/g, suggestions: ['最后一点，', '归结起来，', '收尾来看，', '终章，'] },
  { pattern: /综上所述[，,]/g, suggestions: ['总的说来，', '概括来看，', '总的来看，', '一言以蔽之，'] },
  { pattern: /值得注意的是[，,]/g, suggestions: ['值得留心的是，', '一个有意思的地方是，', '这里要特别提一下，'] },
  { pattern: /不可否认[，,]/g, suggestions: ['得承认，', '老实说，', '说实在的，'] },
  { pattern: /众所周知[，,]/g, suggestions: ['大家都知道，', '人们普遍了解，', '这是常识，'] },
  { pattern: /在一定程度上[，,]?/g, suggestions: ['某种程度上，', '在某个层面，', '多少有些', '可以说'] },

  // 过于工整的排比句/固定句式
  { pattern: /不仅.{2,10}而且.{2,20}/g, suggestions: null }, // 标记需要拆分
  { pattern: /既.{2,10}又.{2,20}/g, suggestions: null },

  // AI 高频使用的过度正式表达
  { pattern: /具有重要的意义/g, suggestions: ['意义不小', '很有分量', '相当关键', '举足轻重'] },
  { pattern: /发挥着至关重要的作用/g, suggestions: ['扮演着关键角色', '起到了决定性的作用', '是其中不可或缺的一环'] },
  { pattern: /为进一步.{2,10}奠定/g, suggestions: ['为后续', '给下一步', '替往后'] },
  { pattern: /提供了有力支撑/g, suggestions: ['给予了坚实支持', '提供了强大助力', '成了重要依仗'] },
  { pattern: /呈现出.{2,10}趋势/g, suggestions: ['显示出……走向', '表现出……态势', '透露出……苗头'] },
  { pattern: /实现了.{2,10}增长/g, suggestions: ['达成了……提升', '取得了……进步', '迈上了……台阶'] },

  // AI 句式过于平行工整的标志
  { pattern: /一方面.{3,20}另一方面.{3,20}/g, suggestions: null },
  { pattern: /不仅.{3,20}还.{3,20}/g, suggestions: null },

  // 过度使用的学术套话
  { pattern: /在.{2,8}的背景下/g, suggestions: ['在……大环境里', '放在……情境中看', '考虑到……的现状'] },
  { pattern: /从.{2,8}的角度来看/g, suggestions: ['以……视角审视', '站在……立场看', '从……这个切面看'] },
  { pattern: /基于以上分析/g, suggestions: ['综合以上讨论', '归纳前述内容', '汇总上面的分析'] },
];

// 根据模式返回随机替换建议
export function getPatternReplacement(match, suggestions) {
  if (!suggestions) return match; // null = 保留原文（仅标记）
  const idx = Math.floor(Math.random() * suggestions.length);
  return suggestions[idx];
}

// 改写强度配置
export const intensityLevels = {
  light: {
    synonymRate: 0.15,      // 同义词替换比例
    sentenceSplit: false,   // 是否拆分长句
    patternReplace: true,   // 是否替换 AI 句式
    addFiller: false,       // 是否添加口语化填充
  },
  medium: {
    synonymRate: 0.35,
    sentenceSplit: true,
    patternReplace: true,
    addFiller: true,
  },
  deep: {
    synonymRate: 0.55,
    sentenceSplit: true,
    patternReplace: true,
    addFiller: true,
  },
};
