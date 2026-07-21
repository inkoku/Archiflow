import React from 'react';
import { register } from '@antv/x6-react-shape';

interface CustomNodeProps {
  node?: any;
  text?: string;
}

/**
 * C4 Person node - represents a user/person in C4 model
 */
const C4Person: React.FC<CustomNodeProps> = ({ text }) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f0f5ff',
      border: '2px solid #1677ff',
      borderRadius: 50,
      padding: 8,
    }}>
      <div style={{ fontSize: 20, marginBottom: 4 }}>👤</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#1677ff', textAlign: 'center' }}>
        {text || 'Person'}
      </div>
    </div>
  );
};

/**
 * C4 System node - represents a software system
 */
const C4System: React.FC<CustomNodeProps> = ({ text }) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #e6f4ff 0%, #f0f5ff 100%)',
      border: '2px solid #1677ff',
      borderRadius: 8,
      padding: 12,
    }}>
      <div style={{ fontSize: 16, marginBottom: 4 }}>💻</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1677ff', textAlign: 'center' }}>
        {text || 'System'}
      </div>
    </div>
  );
};

/**
 * C4 Container node - represents a container (app, database, etc.)
 */
const C4Container: React.FC<CustomNodeProps> = ({ text }) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f6ffed 0%, #f0ffea 100%)',
      border: '2px solid #52c41a',
      borderRadius: 8,
      padding: 12,
    }}>
      <div style={{ fontSize: 16, marginBottom: 4 }}>📦</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#52c41a', textAlign: 'center' }}>
        {text || 'Container'}
      </div>
    </div>
  );
};

/**
 * C4 Component node
 */
const C4Component: React.FC<CustomNodeProps> = ({ text }) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff7e6 0%, #fffbe6 100%)',
      border: '2px solid #fa8c16',
      borderRadius: 8,
      padding: 12,
    }}>
      <div style={{ fontSize: 16, marginBottom: 4 }}>⚙️</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#fa8c16', textAlign: 'center' }}>
        {text || 'Component'}
      </div>
    </div>
  );
};

/**
 * Database node
 */
const DatabaseNode: React.FC<CustomNodeProps> = ({ text }) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f0f0f0 0%, #e8e8e8 100%)',
      border: '2px solid #595959',
      borderRadius: '0 0 50% 50%',
      padding: 8,
    }}>
      <div style={{ fontSize: 16, marginBottom: 4 }}>🗄️</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#595959', textAlign: 'center' }}>
        {text || 'Database'}
      </div>
    </div>
  );
};

/**
 * Register all custom nodes with X6
 */
export function registerCustomNodes(): void {
  register({
    shape: 'c4-person',
    component: C4Person,
    width: 100,
    height: 100,
  });
  register({
    shape: 'c4-system',
    component: C4System,
    width: 180,
    height: 80,
  });
  register({
    shape: 'c4-container',
    component: C4Container,
    width: 180,
    height: 80,
  });
  register({
    shape: 'c4-component',
    component: C4Component,
    width: 160,
    height: 70,
  });
  register({
    shape: 'database',
    component: DatabaseNode,
    width: 120,
    height: 80,
  });
}
