import { useState, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
  isFileSystemAPIAvailable,
  openDirectory,
  downloadFile,
  saveFile,
  uploadFile,
  type FileEntry,
} from '@/utils/fileManager';
import { exportProjectJSON } from '@/utils/exportUtils';

export function DirectoryTree() {
  const { project, setStatusMessage } = useAppStore();
  const [dirEntries, setDirEntries] = useState<FileEntry[] | null>(null);
  const [rootPath, setRootPath] = useState<string>('');
  const hasAPI = isFileSystemAPIAvailable();

  const handleOpenFolder = useCallback(async () => {
    try {
      if (hasAPI) {
        const entries = await openDirectory();
        if (entries) {
          setDirEntries(entries);
          setRootPath('项目文件夹');
          setStatusMessage('文件夹已打开');
        }
      } else {
        // Fallback: upload a file
        const result = await uploadFile();
        if (result) {
          setStatusMessage(`已上传文件: ${result.name}`);
          // Try to parse as JSON project
          try {
            const data = JSON.parse(result.content);
            if (data.diagrams) {
              // Would load project from here
              setStatusMessage(`加载项目: ${data.name || '未命名'}`);
            }
          } catch {
            // Not JSON, just a regular file
          }
        }
      }
    } catch (err: any) {
      setStatusMessage(`操作失败: ${err?.message || '未知错误'}`);
    }
  }, [hasAPI, setStatusMessage]);

  const handleSaveProject = useCallback(async () => {
    const json = JSON.stringify(project, null, 2);
    try {
      if (hasAPI) {
        await saveFile(json, `${project.name || 'project'}.json`, 'application/json');
        setStatusMessage('项目已保存');
      } else {
        downloadFile(json, `${project.name || 'project'}.json`, 'application/json');
        setStatusMessage('项目已下载');
      }
    } catch (err: any) {
      setStatusMessage(`保存失败: ${err?.message}`);
    }
  }, [project, hasAPI, setStatusMessage]);

  const renderEntry = (entry: FileEntry, depth: number = 0) => {
    const isDir = entry.kind === 'directory';
    return (
      <div key={entry.path}>
        <div
          style={{
            ...fileItemStyle,
            paddingLeft: 8 + depth * 16,
          }}
        >
          <span>{isDir ? '📁' : '📄'} {entry.name}</span>
        </div>
        {isDir && entry.children?.map((child) => renderEntry(child, depth + 1))}
      </div>
    );
  };

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>
          {rootPath || '项目文件'}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={handleOpenFolder} style={smallBtnStyle} title="打开文件夹">
            📂
          </button>
          <button onClick={handleSaveProject} style={smallBtnStyle} title="保存项目">
            💾
          </button>
        </div>
      </div>
      <div style={treeContainerStyle}>
        {!hasAPI && (
          <div style={{
            padding: '4px 8px',
            marginBottom: 8,
            fontSize: 11,
            color: 'var(--accent-color)',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius)',
          }}>
            当前浏览器不支持文件夹访问，已降级为文件上传/下载
          </div>
        )}

        {dirEntries ? (
          dirEntries.map((entry) => renderEntry(entry))
        ) : project.diagrams.length > 0 ? (
          <>
            <div style={{
              padding: '4px 8px',
              fontSize: 11,
              color: 'var(--text-secondary)',
              marginBottom: 4,
            }}>
              项目内图表 ({project.diagrams.length})
            </div>
            {project.diagrams.map((d) => (
              <div key={d.id} style={fileItemStyle}>
                <span>📄 {d.title || d.type}</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{d.type}</span>
              </div>
            ))}
          </>
        ) : (
          <div style={emptyStyle}>
            <p>暂无内容</p>
            <p style={{ fontSize: 11, marginTop: 4 }}>打开文件夹或通过左侧生成图表</p>
          </div>
        )}
      </div>
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '50%',
  borderBottom: '1px solid var(--border-color)',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 12px',
  background: 'var(--bg-tertiary)',
  borderBottom: '1px solid var(--border-color)',
};

const smallBtnStyle: React.CSSProperties = {
  padding: '2px 8px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-primary)',
  cursor: 'pointer',
  fontSize: 12,
  lineHeight: '22px',
};

const treeContainerStyle: React.CSSProperties = {
  flex: 1,
  overflow: 'auto',
  padding: 8,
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

const fileItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '4px 8px',
  borderRadius: 'var(--radius)',
  cursor: 'pointer',
  fontSize: 13,
  transition: 'background 0.15s',
};
