import { useMemo } from 'react';
import { diffWords } from 'diff';

export default function DiffViewer({ original, rewritten }) {
  const diffs = useMemo(() => {
    if (!original || !rewritten) return [];
    return diffWords(original, rewritten);
  }, [original, rewritten]);

  if (!original || !rewritten) {
    return (
      <div className="panel diff-panel">
        <div className="panel-header">
          <h2>文本对比</h2>
        </div>
        <div className="empty-state">
          <p>改写完成后，此处将展示原文与结果的逐词对比</p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel diff-panel">
      <div className="panel-header">
        <h2>文本对比</h2>
        <div className="diff-legend">
          <span className="legend-item">
            <span className="legend-color legend-del" />
            原文
          </span>
          <span className="legend-item">
            <span className="legend-color legend-add" />
            改写
          </span>
        </div>
      </div>

      <div className="diff-content">
        {diffs.map((part, i) => {
          const className = part.added
            ? 'diff-added'
            : part.removed
            ? 'diff-removed'
            : 'diff-unchanged';
          return (
            <span key={i} className={className}>
              {part.value}
            </span>
          );
        })}
      </div>

      <div className="diff-side-by-side">
        <div className="diff-col">
          <div className="diff-col-header">原文</div>
          <div className="diff-col-content">
            {diffs.map((part, i) =>
              part.added ? null : (
                <span
                  key={i}
                  className={part.removed ? 'diff-removed' : 'diff-unchanged'}
                >
                  {part.value}
                </span>
              )
            )}
          </div>
        </div>
        <div className="diff-col">
          <div className="diff-col-header">改写</div>
          <div className="diff-col-content">
            {diffs.map((part, i) =>
              part.removed ? null : (
                <span
                  key={i}
                  className={part.added ? 'diff-added' : 'diff-unchanged'}
                >
                  {part.value}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
