import synonymDict from './synonymDict';
import { aigcPatterns, getPatternReplacement, intensityLevels } from './patterns';

// 分割中文段落为句子
function splitSentences(text) {
  // 按中文标点分句，保留标点
  return text
    .replace(/([。！？；\n])(?=[^"'“”‘’])/g, '$1|||')
    .split('|||')
    .filter(s => s.trim());
}

// 分割长句为短句
function splitLongSentence(sentence) {
  if (sentence.length < 30) return sentence;
  // 在逗号、分号处尝试拆分
  const parts = sentence.split(/([，,；;])/);
  if (parts.length < 4) return sentence;

  let result = [];
  let buffer = '';
  for (let i = 0; i < parts.length; i++) {
    buffer += parts[i];
    if (buffer.length > 20 && /[，,；;]/.test(parts[i])) {
      result.push(buffer.trim());
      buffer = '';
    }
  }
  if (buffer.trim()) result.push(buffer.trim());
  return result.length > 1 ? result.join('。') : sentence;
}

// 同义词替换
function replaceSynonyms(text, rate) {
  let result = text;
  for (const [word, synonyms] of Object.entries(synonymDict)) {
    if (Math.random() > rate) continue;
    const regex = new RegExp(word, 'g');
    let match;
    while ((match = regex.exec(result)) !== null) {
      if (Math.random() < rate) {
        const replacement = synonyms[Math.floor(Math.random() * synonyms.length)];
        result = result.substring(0, match.index) + replacement + result.substring(match.index + word.length);
        regex.lastIndex = match.index + replacement.length;
      }
    }
  }
  return result;
}

// 替换 AIGC 常见句式
function replaceAigcPatterns(text) {
  let result = text;
  for (const { pattern, suggestions } of aigcPatterns) {
    if (suggestions === null) continue; // 跳过仅标记不替换的模式
    let match;
    while ((match = pattern.exec(result)) !== null) {
      if (Math.random() < 0.6) {
        const replacement = getPatternReplacement(match[0], suggestions);
        result = result.substring(0, match.index) + replacement + result.substring(match.index + match[0].length);
        // Reset regex lastIndex since string changed
      }
    }
  }
  return result;
}

// 主动→被动转换（中文）
function convertToPassive(sentence) {
  const patterns = [
    { regex: /(我们?|笔者|本文)(.{2,15})(了?)(.{2,20})/g, replacement: '通过$2，$4被予以' },
  ];
  for (const { regex, replacement } of patterns) {
    if (Math.random() < 0.3) {
      sentence = sentence.replace(regex, replacement);
    }
  }
  return sentence;
}

// 添加口语化填充词
function addFillerWords(text) {
  const fillers = [
    { before: '可以说', after: '' },
    { before: '事实上', after: '' },
    { before: '换句话说', after: '' },
    { before: '严格来看', after: '' },
  ];
  const sentences = splitSentences(text);
  if (sentences.length <= 1) return text;

  return sentences.map((s, i) => {
    if (i > 0 && i % 3 === 0 && Math.random() < 0.5) {
      const filler = fillers[Math.floor(Math.random() * fillers.length)];
      return filler.before + '，' + s;
    }
    return s;
  }).join('');
}

// 核心改写函数
export function rewrite(text, mode = 'aigc', intensity = 'medium') {
  if (!text || !text.trim()) return '';

  const config = intensityLevels[intensity] || intensityLevels.medium;
  let result = text;

  switch (mode) {
    case 'aigc':
      // 降 AIGC 模式：重点消除 AI 痕迹
      result = replaceAigcPatterns(result);
      result = replaceSynonyms(result, config.synonymRate);
      // 拆分部分长句让文本更自然
      if (config.sentenceSplit) {
        const sentences = splitSentences(result);
        result = sentences.map(s => splitLongSentence(s)).join('');
      }
      // 添加口语化表达
      if (config.addFiller) {
        result = addFillerWords(result);
      }
      break;

    case 'plagiarism':
      // 降重模式：重点同义词替换 + 句式变换
      result = replaceSynonyms(result, config.synonymRate + 0.1); // 降重时同义词替换力度更大
      // 句式变换
      const sentences = splitSentences(result);
      result = sentences.map(s => {
        let modified = s;
        modified = convertToPassive(modified);
        if (config.sentenceSplit) {
          modified = splitLongSentence(modified);
        }
        return modified;
      }).join('');
      // 也替换 AI 句式（降重时同样有用）
      result = replaceAigcPatterns(result);
      break;

    default:
      result = replaceSynonyms(result, config.synonymRate);
  }

  return result;
}

// 获取改写统计信息
export function getRewriteStats(original, rewritten) {
  if (!original || !rewritten) return { changes: 0, rate: 0 };

  const origChars = original.replace(/\s/g, '').length;
  if (origChars === 0) return { changes: 0, rate: 0 };

  // 简单的字符级差异统计
  let changedChars = 0;
  const origClean = original.replace(/\s/g, '');
  const rewriteClean = rewritten.replace(/\s/g, '');

  const maxLen = Math.max(origClean.length, rewriteClean.length);
  const minLen = Math.min(origClean.length, rewriteClean.length);

  for (let i = 0; i < minLen; i++) {
    if (origClean[i] !== rewriteClean[i]) changedChars++;
  }
  changedChars += maxLen - minLen;

  return {
    changes: changedChars,
    rate: Math.round((changedChars / maxLen) * 100),
  };
}
