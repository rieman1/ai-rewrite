import { useRef } from 'react';

export default function ResultPanel({
  result,
  stats,
  onCopy,
  onExport,
  engineType,  // 'rule' | 'ai' | null
  aiError,
}) {
  const resultRef = useRef(null);

  if (!result && !aiError) {
    return (
      <div className="panel">
        <div className="panel-header">
          <h2>改写结果</h2>
        </div>
        <div className="empty-state">
          <div className="empty-icon">&#9998;</div>
          <p>在左侧输入文本并点击「开始改写」</p>
          <p style={{ fontSize: 12, color: '#999', marginTop: 8 }}>
            支持纯前端规则改写，也可配置 API Key 启用 AI 改写
          </p>
        </div>
      </div>
    );
  }

  if (aiError) {
    return (
      <div className="panel">
        <div className="panel-header">
          <h2>改写结果</h2>
          <span className="engine-badge engine-badge-error">AI 错误</span>
        </div>
        <div className="empty-state">
          <p style={{ color: '#ef4444' }}>{aiError}</p>
          <p style={{ fontSize: 12, color: '#999', marginTop: 8 }}>
            规则改写引擎仍可正常使用
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>改写结果</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {engineType && (
            <span className={`engine-badge engine-badge-${engineType}`}>
              {engineType === 'ai' ? 'AI 改写' : '规则改写'}
            </span>
          )}
          {stats && (
            <span className="char-count">
              改写率 {stats.rate}%
            </span>
          )}
        </div>
      </div>

      <div className="result-content" ref={resultRef}>
        {result}
      </div>

      <div className="result-actions">
        <button className="btn btn-secondary" onClick={onCopy}>
          一键复制
        </button>
        <button className="btn btn-secondary" onClick={() => onExport('txt')}>
          导出 TXT
        </button>
        <button className="btn btn-secondary" onClick={() => onExport('docx')}>
          导出 Word
        </button>
      </div>
    </div>
  );
}
