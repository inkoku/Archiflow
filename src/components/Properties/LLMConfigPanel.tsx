import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getLLMConfig } from '@/utils/llmService';

export function LLMConfigPanel() {
  const { project, setLLMConfig, setStatusMessage } = useAppStore();
  const [expanded, setExpanded] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [apiBaseUrl, setApiBaseUrl] = useState('https://api.deepseek.com/v1');
  const [model, setModel] = useState('deepseek-chat');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    const cfg = getLLMConfig();
    setApiKey(cfg.apiKey || '');
    setApiBaseUrl(cfg.apiBaseUrl);
    setModel(cfg.model);
    setTemperature(cfg.temperature);
    setMaxTokens(cfg.maxTokens);
  }, []);

  const handleSave = () => {
    setLLMConfig({ apiKey, apiBaseUrl, model, temperature, maxTokens });
    setStatusMessage('LLM 配置已保存');
  };

  const handleTest = async () => {
    setTesting(true);
    setStatusMessage('测试连接中...');
    try {
      const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/models`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (res.ok) {
        setStatusMessage('连接成功 ✅');
      } else {
        setStatusMessage(`连接失败 (${res.status})`);
      }
    } catch (err: any) {
      setStatusMessage(`连接失败: ${err?.message || '未知错误'}`);
    }
    setTesting(false);
  };

  return (
    <div style={{ borderTop: '1px solid var(--border-color)' }}>
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          padding: '8px 12px',
          background: 'var(--bg-tertiary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        <span>LLM 配置</span>
        <span>{expanded ? '▼' : '▶'}</span>
      </div>
      {expanded && (
        <div style={{ padding: '8px 12px', fontSize: 12 }}>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>API Base URL</label>
            <input value={apiBaseUrl} onChange={(e) => setApiBaseUrl(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={inputStyle}
              placeholder="sk-xxx"
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Model</label>
            <input value={model} onChange={(e) => setModel(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Temperature ({temperature})</label>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Max Tokens</label>
            <input
              type="number"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
              style={inputStyle}
              min={256}
              max={32768}
            />
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={handleSave} style={btnStyle}>保存</button>
            <button onClick={handleTest} disabled={testing} style={{ ...btnStyle, background: 'var(--bg-tertiary)' }}>
              {testing ? '测试中...' : '测试连接'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: 4,
  color: 'var(--text-secondary)',
  fontSize: 11,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 28,
  padding: '0 8px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  fontSize: 12,
};

const btnStyle: React.CSSProperties = {
  flex: 1,
  height: 28,
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--accent-color)',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 12,
};
