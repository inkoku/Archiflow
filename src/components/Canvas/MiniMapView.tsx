import { useEffect, useRef } from 'react';
import { MiniMap } from '@antv/x6-plugin-minimap';

interface MiniMapViewProps {
  graph: any; // Graph instance
}

export function MiniMapView({ graph }: MiniMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const miniMapRef = useRef<MiniMap | null>(null);

  useEffect(() => {
    if (!graph || !containerRef.current || miniMapRef.current) return;

    const miniMap = new MiniMap({
      container: containerRef.current,
      width: 200,
      height: 150,
      padding: 10,
    });

    // Use the graph's minimap plugin
    try {
      (graph as any).use(miniMap);
    } catch (e) {
      // ignore if already added
    }

    miniMapRef.current = miniMap;

    return () => {
      miniMapRef.current = null;
    };
  }, [graph]);

  if (!graph) return null;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        bottom: 12,
        right: 12,
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius)',
        background: 'var(--bg-primary)',
        boxShadow: 'var(--shadow)',
        overflow: 'hidden',
        zIndex: 100,
        width: 200,
        height: 150,
      }}
    />
  );
}
