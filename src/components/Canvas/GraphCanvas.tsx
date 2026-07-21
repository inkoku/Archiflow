import { useEffect, useRef } from 'react';
import { Graph, Node } from '@antv/x6';
import { MiniMap } from '@antv/x6-plugin-minimap';
import { Selection } from '@antv/x6-plugin-selection';
import { Keyboard } from '@antv/x6-plugin-keyboard';
import { History } from '@antv/x6-plugin-history';
import { Snapline } from '@antv/x6-plugin-snapline';
import { useAppStore } from '@/store/useAppStore';
import { renderDiagramToX6 } from '@/utils/x6Renderer';
import { registerCustomNodes } from '@/components/Canvas/CustomNodes';
import { exportToPNG, exportToSVG, diagramToMermaid, exportToMarkdown } from '@/utils/exportUtils';

// Register custom nodes once
registerCustomNodes();

export function GraphCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<Graph | null>(null);
  const { project, ui } = useAppStore();
  const activeDiagram = project.diagrams.find((d) => d.id === ui.activeDiagramId);

  // Initialize X6 Graph
  useEffect(() => {
    if (!containerRef.current || graphRef.current) return;

    const graph = new Graph({
      container: containerRef.current,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      background: { color: 'var(--bg-primary)' },
      grid: { visible: true, type: 'dot', args: { color: 'var(--border-color)', thickness: 1 } },
      panning: { enabled: true },
      mousewheel: { enabled: true, zoomAtMousePosition: true },
      connecting: { router: 'manhattan', connector: 'rounded' },
      highlighting: {
        nodeAvailable: { name: 'stroke', args: { padding: 4 } },
      },
    });

    graphRef.current = graph;

    // Add MiniMap
    const miniMapContainer = document.createElement('div');
    miniMapContainer.style.cssText =
      'position:absolute;bottom:8px;right:8px;border:1px solid var(--border-color);' +
      'border-radius:4px;background:var(--bg-primary);box-shadow:var(--shadow);' +
      'overflow:hidden;z-index:100;width:180px;height:130px;';
    containerRef.current.appendChild(miniMapContainer);

    try {
      const miniMap = new MiniMap({
        container: miniMapContainer,
        width: 180,
        height: 130,
        padding: 6,
      });
      graph.use(miniMap);
    } catch (e) {
      console.warn('MiniMap init failed:', e);
    }

    // Selection plugin
    graph.use(
      new Selection({
        enabled: true,
        rubberband: true,
        showNodeSelectionBox: true,
        multiple: true,
      })
    );

    // Keyboard shortcuts
    const keyboard = new Keyboard({
      enabled: true,
      global: true,
    });
    graph.use(keyboard);
    keyboard.bindKey('ctrl+z', () => {
      (graph as any).undo?.();
    });
    keyboard.bindKey('ctrl+shift+z', () => {
      (graph as any).redo?.();
    });

    // History (undo/redo)
    graph.use(new History({ enabled: true }));

    // Snapline
    graph.use(new Snapline({ enabled: true }));

    // Listen for cell selection to update store
    graph.on('cell:selected', ({ cell }) => {
      useAppStore.getState().setSelectedCell(cell.id);
    });
    graph.on('cell:unselected', () => {
      useAppStore.getState().setSelectedCell(null);
    });
    graph.on('selection:changed', ({ added }: any) => {
      if (added.length > 0) {
        useAppStore.getState().setSelectedCell(added[0].id);
      } else {
        useAppStore.getState().setSelectedCell(null);
      }
    });

    // Sync cell changes to store
    graph.on('cell:change:*', ({ cell }: any) => {
      if (!cell) return;
      const data = cell.getData();
      if (data?.nodeData && cell.isNode()) {
        const node = cell as Node;
        const pos = node.getPosition();
        const size = node.getSize();
        const attrs = node.getAttrs();
        useAppStore.getState().updateNode(cell.id, {
          x: pos.x,
          y: pos.y,
          width: size.width,
          height: size.height,
          style: {
            fill: (attrs as any).body?.fill as string,
            stroke: (attrs as any).body?.stroke as string,
            strokeWidth: (attrs as any).body?.strokeWidth as number,
            color: (attrs as any).label?.fill as string,
            fontSize: (attrs as any).label?.fontSize as number,
          },
        });
      }
    });

    const handleResize = () => {
      if (containerRef.current) {
        graph.resize(containerRef.current.clientWidth, containerRef.current.clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      graph.dispose();
      graphRef.current = null;
    };
  }, []);

  // Render active diagram when it changes
  useEffect(() => {
    const graph = graphRef.current;
    if (!graph || !activeDiagram) return;
    renderDiagramToX6(graph, activeDiagram);
    useAppStore.getState().setStatusMessage(`已加载图表: ${activeDiagram.title} (${activeDiagram.type})`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDiagram?.id]);

  const handleToolAction = (action: string) => {
    const graph = graphRef.current;
    if (!graph) return;

    const g = graph as any;

    switch (action) {
      case 'add-node': {
        const id = `node-${Date.now()}`;
        g.addNode({
          id,
          x: 100 + Math.random() * 300,
          y: 100 + Math.random() * 200,
          width: 160,
          height: 50,
          label: '新节点',
          attrs: {
            body: { fill: '#1677ff', stroke: '#1677ff', strokeWidth: 2, rx: 6, ry: 6 },
            label: { fill: '#fff', fontSize: 14 },
          },
          data: {
            nodeData: {
              id,
              type: 'rect',
              label: '新节点',
              x: 100, y: 100, width: 160, height: 50,
              style: { fill: '#1677ff', stroke: '#1677ff', strokeWidth: 2, color: '#fff', fontSize: 14 },
              mermaidOrigin: '',
            },
          },
        });
        break;
      }
      case 'delete': {
        const selected = g.getSelectedCells?.();
        if (selected?.length) {
          g.removeCells(selected);
        }
        break;
      }
      case 'undo': {
        g.undo?.();
        break;
      }
      case 'redo': {
        g.redo?.();
        break;
      }
      case 'layout': {
        if (activeDiagram) {
          renderDiagramToX6(graph, activeDiagram);
        }
        break;
      }
      case 'zoomin': {
        g.zoom(0.1);
        break;
      }
      case 'zoomout': {
        g.zoom(-0.1);
        break;
      }
      case 'fit': {
        g.centerContent({ padding: 60 });
        break;
      }
      case 'export-png': {
        if (containerRef.current) {
          exportToPNG(containerRef.current, activeDiagram?.title || 'diagram');
        }
        break;
      }
      case 'export-svg': {
        exportToSVG(graph, activeDiagram?.title || 'diagram');
        break;
      }
      case 'export-md': {
        if (activeDiagram) {
          exportToMarkdown(activeDiagram, activeDiagram.title);
        }
        break;
      }
      case 'export-mermaid': {
        if (activeDiagram) {
          const code = diagramToMermaid(activeDiagram);
          useAppStore.getState().setMermaidCode(code);
          useAppStore.getState().setStatusMessage('Mermaid 代码已生成');
        }
        break;
      }
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Mini Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 8px',
        background: 'var(--bg-tertiary)',
        borderBottom: '1px solid var(--border-color)',
        flexShrink: 0,
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginRight: 8 }}>
          工具栏
        </span>
        <button onClick={() => handleToolAction('add-node')} style={toolBtnStyle}>+ 节点</button>
        <button onClick={() => handleToolAction('delete')} style={toolBtnStyle}>删除</button>
        <button onClick={() => handleToolAction('undo')} style={toolBtnStyle}>↩ 撤销</button>
        <button onClick={() => handleToolAction('redo')} style={toolBtnStyle}>↪ 重做</button>
        <button onClick={() => handleToolAction('layout')} style={toolBtnStyle}>⊞ 布局</button>
        <button onClick={() => handleToolAction('zoomin')} style={toolBtnStyle}>🔍+</button>
        <button onClick={() => handleToolAction('zoomout')} style={toolBtnStyle}>🔍-</button>
        <button onClick={() => handleToolAction('fit')} style={toolBtnStyle}>⊡ 适应</button>
        <span style={{ width: 1, height: 20, background: 'var(--border-color)', margin: '0 4px' }} />
        <button onClick={() => handleToolAction('export-png')} style={toolBtnStyle}>导出 PNG</button>
        <button onClick={() => handleToolAction('export-svg')} style={toolBtnStyle}>导出 SVG</button>
        <button onClick={() => handleToolAction('export-md')} style={toolBtnStyle}>导出 MD</button>
        <button onClick={() => handleToolAction('export-mermaid')} style={toolBtnStyle}>生成代码</button>
        {activeDiagram && (
          <span style={{ marginLeft: 12, fontSize: 11, color: 'var(--text-secondary)' }}>
            {activeDiagram.title} ({activeDiagram.nodes.length} 节点, {activeDiagram.edges.length} 边)
          </span>
        )}
      </div>
      {/* Canvas Container */}
      <div ref={containerRef} style={{ flex: 1, position: 'relative' }} />
    </div>
  );
}

const toolBtnStyle: React.CSSProperties = {
  padding: '2px 8px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  fontSize: 12,
  lineHeight: '22px',
  whiteSpace: 'nowrap',
  transition: 'background 0.15s',
};
