import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 生产模式：serve Vite 构建产物
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')));
}

// 内置默认提示词（兜底用）
const DEFAULT_PROMPTS = {
  aigc: `你是一个专业的文本改写助手，擅长将 AI 生成的文本改写为更自然、更像人类写作的内容。

改写要求：
1. 打破 AI 文本的机械感和模板化特征
2. 变换句式结构，避免重复使用相似的句式
3. 适当加入个人化表达和口语化过渡
4. 保留原文的全部核心信息和数据
5. 引入少量不完美性（如非关键性冗余、自然的补充说明）
6. 避免使用"首先其次最后"等过于工整的逻辑连接词
7. 句长要有变化，长短交错
8. 直接输出改写后的文本，不要加任何说明文字或前缀`,

  plagiarism: `你是一个专业的学术论文降重助手，擅长在不改变原意的前提下进行深度改写。

改写要求：
1. 对原文进行深度同义词替换和句式重组
2. 调整语序，改变句子之间的逻辑顺序
3. 合并或拆分句子以改变文本指纹
4. 保留全部核心观点、数据和引用
5. 专业术语保持不变
6. 直接输出改写后的文本，不要添加任何说明文字或前缀`,
};

// 调用 DeepSeek API（OpenAI 兼容格式）
async function callDeepSeek(text, systemPrompt) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey || apiKey.includes('填写你的') || apiKey.includes('your-key')) {
    throw new Error('未配置 DEEPSEEK_API_KEY，请在 .env 文件中设置');
  }

  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.deepseek.com',
  });

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `请改写以下文本：\n\n${text}` },
  ];

  const response = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages,
    max_tokens: 4096,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || '';
}

// 调用 Anthropic Claude API
async function callClaude(text, systemPrompt) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey.includes('your-key-here') || apiKey.includes('填写你的')) {
    throw new Error('未配置 ANTHROPIC_API_KEY，请在 .env 文件中设置');
  }

  const anthropic = new Anthropic({ apiKey });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: `请改写以下文本：\n\n${text}` }],
  });

  return response.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('');
}

// API 改写接口
app.post('/api/rewrite', async (req, res) => {
  try {
    const { text, mode, systemPrompt, provider } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: '文本内容不能为空' });
    }

    // 用户自定义提示词优先，否则用内置默认
    const finalPrompt = systemPrompt?.trim() || DEFAULT_PROMPTS[mode] || DEFAULT_PROMPTS.aigc;

    // 选择 API 提供商
    const apiProvider = provider || process.env.DEFAULT_PROVIDER || 'deepseek';
    let result;

    if (apiProvider === 'anthropic') {
      result = await callClaude(text, finalPrompt);
    } else {
      // 默认走 DeepSeek
      result = await callDeepSeek(text, finalPrompt);
    }

    if (!result) {
      throw new Error('API 返回了空结果，请重试');
    }

    res.json({ result });
  } catch (err) {
    console.error('API 改写失败:', err.message);
    res.status(500).json({
      error: err.message || '改写失败，请重试',
    });
  }
});

// 生产环境 SPA fallback
if (process.env.NODE_ENV === 'production') {
  app.get('/{*splat}', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
  });
}

// 首次启动时自动创建 .env
const envPath = join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  const defaultEnv = `# ===== AI 降重助手 - 配置 =====
# 推荐使用 DeepSeek（国内可直接用，便宜）https://platform.deepseek.com/api_keys
# 也可用 Anthropic Claude（国外，效果更好）https://console.anthropic.com
# 至少填一个即可

DEEPSEEK_API_KEY=sk-填写你的DeepSeek_API_Key
ANTHROPIC_API_KEY=sk-ant-填写你的Anthropic_API_Key
DEFAULT_PROVIDER=deepseek
PORT=3001
`;
  fs.writeFileSync(envPath, defaultEnv, 'utf-8');
}

app.listen(PORT, () => {
  console.log('');
  console.log('  ===================================');
  console.log('    AI 降重助手 已启动');
  if (process.env.NODE_ENV === 'production') {
    console.log(`    访问: http://localhost:${PORT}`);
  } else {
    console.log(`    前端: http://localhost:5173`);
    console.log(`    后端: http://localhost:${PORT}`);
  }
  console.log('  ===================================');
  console.log('');

  const hasDeepSeek = process.env.DEEPSEEK_API_KEY && !process.env.DEEPSEEK_API_KEY.includes('填写你的') && !process.env.DEEPSEEK_API_KEY.includes('your-key');
  const hasAnthropic = process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY.includes('your-key-here') && !process.env.ANTHROPIC_API_KEY.includes('填写你的');

  if (!hasDeepSeek && !hasAnthropic) {
    console.log('  [提示] 未配置任何 API Key，AI 改写暂不可用');
    console.log('  编辑 .env 文件，至少填入一个 API Key');
    console.log('  推荐 DeepSeek：https://platform.deepseek.com/api_keys');
    console.log('  规则改写引擎（纯前端）不受影响');
    console.log('');
  } else {
    if (hasDeepSeek) console.log('  [已配置] DeepSeek API');
    if (hasAnthropic) console.log('  [已配置] Anthropic Claude API');
    console.log('');
  }
});
