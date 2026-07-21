import { useAppStore } from '@/store/useAppStore';
import { LLMConfigPanel } from './LLMConfigPanel';
import { AIGeneratePanel } from './AIGeneratePanel';

export function PropertyPanel() {
  const { ui } = useAppStore();

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>属性</span>
      </div>
      <div style={contentStyle}>
        {ui.selectedCellId ? (
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            <p>已选中: {ui.selectedCellId}</p>
            <hr style={dividerStyle} />
            <div style={fieldStyle}>
              <label style={labelStyle}>填充色</label>
              <input type="color" defaultValue="#1677ff" style={colorInputStyle} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>边框色</label>
              <input type="color" defaultValue="#d9d9d9" style={colorInputStyle} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>边框粗细</label>
              <input type="number" defaultValue={2} min={0} max={10} style={numberInputStyle} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>字体大小</label>
              <input type="number" defaultValue={14} min={8} max={48} style={numberInputStyle} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>文字颜色</label>
              <input type="color" defaultValue="#ffffff" style={colorInputStyle} />
            </div>
          </div>
        ) : (
          <div style={emptyStyle}>
            <p>选择节点或边</p>
            <p style={{ fontSize: 11, marginTop: 4 }}>点击画布中的元素查看属性</p>
          </div>
        )}
      </div>
      <LLMConfigPanel />
      <AIGeneratePanel />
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '50%',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '8px 12px',
  background: 'var(--bg-tertiary)',
  borderBottom: '1px solid var(--border-color)',
  flexShrink: 0,
};

const contentStyle: React.CSSProperties = {
  flex: 1,
  overflow: 'auto',
  padding: 12,
};

const emptyStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  color: 'var(--text-secondary)',
  fontSize: 13,
};

const dividerStyle: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid var(--border-color)',
  margin: '8px 0',
};

const fieldStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 8,
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  color: 'var(--text-secondary)',
};

const colorInputStyle: React.CSSProperties = {
  width: 60,
  height: 28,
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  padding: 2,
  cursor: 'pointer',
};

const numberInputStyle: React.CSSProperties = {
  width: 60,
  height: 28,
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  padding: '0 8px',
  fontSize: 12,
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
};
