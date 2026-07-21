export interface NodeData {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    color?: string;
    fontSize?: number;
  };
  mermaidOrigin: string;
  parentId?: string;
  ports?: PortData[];
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
  style: {
    stroke?: string;
    strokeWidth?: number;
    strokeDasharray?: string;
  };
  mermaidOrigin: string;
}

export interface PortData {
  id: string;
  group: string;
}

export interface DiagramData {
  id: string;
  type: string;
  title: string;
  orientation: 'TB' | 'LR';
  nodes: NodeData[];
  edges: EdgeData[];
  metadata: {
    originalMermaidCode?: string;
    llmGenerated?: boolean;
  };
}

export interface ProjectData {
  id: string;
  name: string;
  diagrams: DiagramData[];
  settings: UserSettings;
}

export interface UserSettings {
  llmConfig?: LLMConfig;
  theme: 'light' | 'dark';
}

export interface LLMConfig {
  apiBaseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface UIState {
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  leftPanelWidth: number;
  rightPanelWidth: number;
  selectedCellId: string | null;
  statusMessage: string;
  isFullscreen: boolean;
  theme: 'light' | 'dark';
  activeDiagramId: string | null;
}
