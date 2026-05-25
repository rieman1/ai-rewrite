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

function loadPrompts() {
  try {
    const saved = localStorage.getItem('rewrite_prompts');
    if (saved) return JSON.parse(saved);
  } catch {}
  return { ...DEFAULT_PROMPTS };
}

function loadProvider() {
  return localStorage.getItem('rewrite_provider') || 'deepseek';
}

export default function PromptSettings({ onClose }) {
  const prompts = loadPrompts();
  const provider = loadProvider();

  const handleSave = (e) => {
    e.preventDefault();
    const data = {
      aigc: e.target.aigc.value.trim(),
      plagiarism: e.target.plagiarism.value.trim(),
    };
    localStorage.setItem('rewrite_prompts', JSON.stringify(data));
    localStorage.setItem('rewrite_provider', e.target.provider.value);
    onClose();
  };

  const handleReset = () => {
    localStorage.removeItem('rewrite_prompts');
    localStorage.removeItem('rewrite_provider');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>提示词设置</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body">
            <div className="prompt-field">
              <label>AI 提供商</label>
              <p className="prompt-hint">
                选择调用哪个大模型 API 进行改写（需在 .env 中配置对应的 Key）
              </p>
              <select name="provider" defaultValue={provider} className="provider-select">
                <option value="deepseek">DeepSeek（推荐，国内可用）</option>
                <option value="anthropic">Anthropic Claude（国外）</option>
              </select>
            </div>

            <div className="prompt-field">
              <label>降 AIGC 提示词</label>
              <p className="prompt-hint">
                用于将 AI 生成的文本改写得更像人类写作
              </p>
              <textarea
                name="aigc"
                defaultValue={prompts.aigc}
                rows={10}
                spellCheck={false}
              />
            </div>

            <div className="prompt-field">
              <label>降重提示词</label>
              <p className="prompt-hint">
                用于学术论文降重，保留原意的同时降低查重率
              </p>
              <textarea
                name="plagiarism"
                defaultValue={prompts.plagiarism}
                rows={10}
                spellCheck={false}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              恢复默认
            </button>
            <div className="modal-footer-right">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                取消
              </button>
              <button type="submit" className="btn btn-primary">
                保存
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export { DEFAULT_PROMPTS, loadPrompts, loadProvider };
