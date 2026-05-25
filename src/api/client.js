// 前端 API 客户端 - 调用本地后端代理
export async function callAIRewrite(text, mode, systemPrompt, provider) {
  const response = await fetch('/api/rewrite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode, systemPrompt, provider }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error || `服务器错误: ${response.status}`);
  }

  const data = await response.json();
  return data.result;
}
