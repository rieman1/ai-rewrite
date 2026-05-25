import { useState, useCallback } from 'react';
import TextInput from './components/TextInput';
import ResultPanel from './components/ResultPanel';
import DiffViewer from './components/DiffViewer';
import Toast from './components/Toast';
import PromptSettings, { loadPrompts, loadProvider } from './components/PromptSettings';
import { rewrite, getRewriteStats } from './engine/rewriter';
import { callAIRewrite } from './api/client';
import './App.css';

export default function App() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState('aigc');
  const [intensity, setIntensity] = useState('medium');
  const [result, setResult] = useState('');
  const [stats, setStats] = useState(null);
  const [engineType, setEngineType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [showSettings, setShowSettings] = useState(false);
  const [settingsKey, setSettingsKey] = useState(0);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleRewrite = useCallback(async () => {
    if (!text.trim()) return;
    setLoading(true);
    setAiError('');
    setResult('');
    setStats(null);
    setEngineType(null);

    try {
      const prompts = loadPrompts();
      const provider = loadProvider();
      const systemPrompt = prompts[mode];
      const aiResult = await callAIRewrite(text, mode, systemPrompt, provider);
      if (aiResult) {
        setResult(aiResult);
        setEngineType('ai');
        setStats(getRewriteStats(text, aiResult));
        setLoading(false);
        showToast(`AI 改写完成（${provider === 'anthropic' ? 'Claude' : 'DeepSeek'}）`);
        return;
      }
    } catch (err) {
      console.warn('AI 改写失败，回退到规则引擎:', err.message);
      setAiError(err.message);
    }

    const ruleResult = rewrite(text, mode, intensity);
    setResult(ruleResult);
    setEngineType('rule');
    setStats(getRewriteStats(text, ruleResult));
    setLoading(false);
    showToast('规则改写完成（AI 未配置，已使用规则引擎）');
  }, [text, mode, intensity, showToast]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(result);
      showToast('已复制到剪贴板');
    } catch {
      showToast('复制失败，请手动复制', 'error');
    }
  }, [result, showToast]);

  const handleExport = useCallback((format) => {
    const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rewrite-result.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出为 ${format.toUpperCase()} 文件`);
  }, [result, showToast]);

  const handleOpenSettings = () => {
    setSettingsKey(k => k + 1);
    setShowSettings(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI 降重助手</h1>
        <p className="subtitle">
          降低 AIGC 检测 & 论文降重 · 支持 DeepSeek / Claude
        </p>
        <button className="settings-btn" onClick={handleOpenSettings} title="提示词设置">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          提示词设置
        </button>
      </header>

      <main className="app-main">
        <div className="top-row">
          <TextInput
            text={text}
            onChange={setText}
            mode={mode}
            onModeChange={setMode}
            intensity={intensity}
            onIntensityChange={setIntensity}
            onRewrite={handleRewrite}
            loading={loading}
          />
          <ResultPanel
            result={result}
            stats={stats}
            onCopy={handleCopy}
            onExport={handleExport}
            engineType={engineType}
            aiError={aiError}
          />
        </div>
        <DiffViewer original={text} rewritten={result} />
      </main>

      <footer className="app-footer">
        <p>推荐使用 DeepSeek（国内可用，便宜）| 点右上角设置切换 API 提供商</p>
      </footer>

      {showSettings && (
        <PromptSettings
          key={settingsKey}
          onClose={() => setShowSettings(false)}
        />
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
