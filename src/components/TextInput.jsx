export default function TextInput({
  text,
  onChange,
  mode,
  onModeChange,
  intensity,
  onIntensityChange,
  onRewrite,
  loading,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <h2>原文输入</h2>
        <span className="char-count">{text.length} 字</span>
      </div>

      <textarea
        className="text-input"
        value={text}
        onChange={e => onChange(e.target.value)}
        placeholder="在此粘贴需要改写的文本...
支持中文学术论文、AI 生成内容等各类文本"
        rows={12}
      />

      <div className="controls">
        <div className="control-group">
          <label>改写模式</label>
          <div className="mode-toggle">
            <button
              className={mode === 'aigc' ? 'active' : ''}
              onClick={() => onModeChange('aigc')}
            >
              降 AIGC
            </button>
            <button
              className={mode === 'plagiarism' ? 'active' : ''}
              onClick={() => onModeChange('plagiarism')}
            >
              降重
            </button>
          </div>
        </div>

        <div className="control-group">
          <label>改写强度</label>
          <div className="intensity-slider">
            <input
              type="range"
              min="0"
              max="2"
              value={intensity === 'light' ? 0 : intensity === 'medium' ? 1 : 2}
              onChange={e => {
                const map = ['light', 'medium', 'deep'];
                onIntensityChange(map[parseInt(e.target.value)]);
              }}
            />
            <span className="intensity-label">
              {intensity === 'light' ? '轻度' : intensity === 'medium' ? '中度' : '深度'}
            </span>
          </div>
        </div>

        <button
          className="btn btn-primary"
          onClick={onRewrite}
          disabled={!text.trim() || loading}
        >
          {loading ? '改写中...' : '开始改写'}
        </button>
      </div>
    </div>
  );
}
