import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProjectData, DiagramData, NodeData, EdgeData, UIState, LLMConfig, UserSettings } from '@/types';

interface AppStore {
  project: ProjectData;
  ui: UIState;
  inputText: string;
  mermaidCode: string;

  setInputText: (text: string) => void;
  setMermaidCode: (code: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  toggleFullscreen: () => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  setLeftPanelWidth: (w: number) => void;
  setRightPanelWidth: (w: number) => void;
  setSelectedCell: (id: string | null) => void;
  setStatusMessage: (msg: string) => void;
  setActiveDiagram: (id: string | null) => void;
  setLLMConfig: (config: LLMConfig) => void;

  loadDiagram: (diagram: DiagramData) => void;
  updateNode: (nodeId: string, updates: Partial<NodeData>) => void;
  updateEdge: (edgeId: string, updates: Partial<EdgeData>) => void;
  addDiagram: (diagram: DiagramData) => void;
  removeDiagram: (id: string) => void;
  updateProjectName: (name: string) => void;
}

const defaultProject: ProjectData = {
  id: crypto.randomUUID?.() || Date.now().toString(36),
  name: '未命名项目',
  diagrams: [],
  settings: {
    theme: 'light',
  },
};

const defaultUI: UIState = {
  leftPanelOpen: true,
  rightPanelOpen: true,
  leftPanelWidth: 400,
  rightPanelWidth: 320,
  selectedCellId: null,
  statusMessage: '就绪',
  isFullscreen: false,
  theme: 'light',
  activeDiagramId: null,
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      project: defaultProject,
      ui: defaultUI,
      inputText: '',
      mermaidCode: '',

      setInputText: (text) => set({ inputText: text }),
      setMermaidCode: (code) => set({ mermaidCode: code }),
      setTheme: (theme) =>
        set((s) => ({
          project: { ...s.project, settings: { ...s.project.settings, theme } },
          ui: { ...s.ui, theme },
        })),
      toggleTheme: () => {
        const current = get().ui.theme;
        const next = current === 'light' ? 'dark' : 'light';
        set((s) => ({
          project: { ...s.project, settings: { ...s.project.settings, theme: next } },
          ui: { ...s.ui, theme: next },
        }));
      },
      toggleFullscreen: () => set((s) => ({ ui: { ...s.ui, isFullscreen: !s.ui.isFullscreen } })),
      toggleLeftPanel: () => set((s) => ({ ui: { ...s.ui, leftPanelOpen: !s.ui.leftPanelOpen } })),
      toggleRightPanel: () => set((s) => ({ ui: { ...s.ui, rightPanelOpen: !s.ui.rightPanelOpen } })),
      setLeftPanelWidth: (w) => set((s) => ({ ui: { ...s.ui, leftPanelWidth: w } })),
      setRightPanelWidth: (w) => set((s) => ({ ui: { ...s.ui, rightPanelWidth: w } })),
      setSelectedCell: (id) => set((s) => ({ ui: { ...s.ui, selectedCellId: id } })),
      setStatusMessage: (msg) => set((s) => ({ ui: { ...s.ui, statusMessage: msg } })),
      setActiveDiagram: (id) => set((s) => ({ ui: { ...s.ui, activeDiagramId: id } })),
      setLLMConfig: (config) =>
        set((s) => ({
          project: {
            ...s.project,
            settings: { ...s.project.settings, llmConfig: config },
          },
        })),

      loadDiagram: (diagram) => {
        const state = get();
        const idx = state.project.diagrams.findIndex((d) => d.id === diagram.id);
        let diagrams: DiagramData[];
        if (idx >= 0) {
          diagrams = state.project.diagrams.map((d, i) => (i === idx ? diagram : d));
        } else {
          diagrams = [...state.project.diagrams, diagram];
        }
        set({
          project: { ...state.project, diagrams },
          ui: { ...state.ui, activeDiagramId: diagram.id },
        });
      },

      updateNode: (nodeId, updates) => {
        const state = get();
        const activeId = state.ui.activeDiagramId;
        if (!activeId) return;
        const diagrams = state.project.diagrams.map((d) => {
          if (d.id !== activeId) return d;
          return {
            ...d,
            nodes: d.nodes.map((n) => (n.id === nodeId ? { ...n, ...updates } : n)),
          };
        });
        set({ project: { ...state.project, diagrams } });
      },

      updateEdge: (edgeId, updates) => {
        const state = get();
        const activeId = state.ui.activeDiagramId;
        if (!activeId) return;
        const diagrams = state.project.diagrams.map((d) => {
          if (d.id !== activeId) return d;
          return {
            ...d,
            edges: d.edges.map((e) => (e.id === edgeId ? { ...e, ...updates } : e)),
          };
        });
        set({ project: { ...state.project, diagrams } });
      },

      addDiagram: (diagram) =>
        set((s) => ({
          project: { ...s.project, diagrams: [...s.project.diagrams, diagram] },
          ui: { ...s.ui, activeDiagramId: diagram.id },
        })),

      removeDiagram: (id) =>
        set((s) => ({
          project: {
            ...s.project,
            diagrams: s.project.diagrams.filter((d) => d.id !== id),
          },
          ui: {
            ...s.ui,
            activeDiagramId: s.ui.activeDiagramId === id ? null : s.ui.activeDiagramId,
          },
        })),

      updateProjectName: (name) =>
        set((s) => ({ project: { ...s.project, name } })),
    }),
    {
      name: 'memaid-storage',
      partialize: (state) => ({
        project: state.project,
        ui: { ...state.ui, isFullscreen: false },
      }),
    }
  )
);
