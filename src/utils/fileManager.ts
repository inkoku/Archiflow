/**
 * File Manager utility using File System Access API
 * Falls back to upload/download when API is not available
 */

export interface FileEntry {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  children?: FileEntry[];
}

/**
 * Check if File System Access API is available
 */
export function isFileSystemAPIAvailable(): boolean {
  return 'showDirectoryPicker' in window;
}

/**
 * Open a directory picker and read its structure
 */
export async function openDirectory(): Promise<FileEntry[] | null> {
  try {
    const dirHandle = await (window as any).showDirectoryPicker();
    const entries = await readDirectoryEntries(dirHandle, '');
    return entries;
  } catch (err: any) {
    if (err.name === 'AbortError' || err.message?.includes('abort')) {
      return null; // User cancelled
    }
    console.error('Directory picker error:', err);
    throw new Error('无法打开文件夹');
  }
}

/**
 * Recursively read directory entries
 */
async function readDirectoryEntries(
  dirHandle: FileSystemDirectoryHandle,
  parentPath: string
): Promise<FileEntry[]> {
  const entries: FileEntry[] = [];

  for await (const [name, handle] of (dirHandle as any).entries()) {
    const path = parentPath ? `${parentPath}/${name}` : name;
    if (handle.kind === 'directory') {
      const children = await readDirectoryEntries(handle, path);
      entries.push({ name, path, kind: 'directory', children });
    } else {
      entries.push({ name, path, kind: 'file' });
    }
  }

  // Sort: directories first, then files, alphabetically
  entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return entries;
}

/**
 * Read a file's content as text
 */
export async function readFileContent(fileHandle: FileSystemFileHandle): Promise<string> {
  const file = await fileHandle.getFile();
  return file.text();
}

/**
 * Save content to a file using showSaveFilePicker
 */
export async function saveFile(
  content: string,
  suggestedName: string,
  mimeType: string = 'text/plain'
): Promise<boolean> {
  try {
    const fileHandle = await (window as any).showSaveFilePicker({
      suggestedName,
      types: [
        {
          description: 'File',
          accept: { [mimeType]: ['.json', '.md', '.mermaid', '.txt'] },
        },
      ],
    });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch (err: any) {
    if (err.name === 'AbortError') return false;
    throw new Error('保存失败');
  }
}

/**
 * Fallback: download content as a file
 */
export function downloadFile(
  content: string,
  fileName: string,
  mimeType: string = 'text/plain'
): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Fallback: upload a file and read its content
 */
export function uploadFile(): Promise<{ name: string; content: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.md,.mermaid,.txt';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const content = await file.text();
      resolve({ name: file.name, content });
    };
    input.click();
  });
}
