/**
 * FlowInboxPanel - Main sidebar component injected into Gmail
 */

import React, { useState } from 'react';
import PipelineView from '../Pipeline/PipelineView';
import ContactPanel from '../Contact/ContactPanel';
import TodayView from './TodayView';

type ViewType = 'pipeline' | 'contact' | 'today';

const FlowInboxPanel: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('pipeline');
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            F
          </div>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Flow</h2>
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            fontSize: '20px'
          }}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      {!isCollapsed && (
        <>
          {/* Navigation */}
          <div style={{
            display: 'flex',
            gap: '4px',
            padding: '8px 16px',
            borderBottom: '1px solid #e0e0e0'
          }}>
            {(['pipeline', 'today', 'contact'] as ViewType[]).map((view) => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  background: activeView === view ? '#667eea' : 'transparent',
                  color: activeView === view ? 'white' : '#666',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                  textTransform: 'capitalize',
                  transition: 'all 0.2s'
                }}
              >
                {view}
              </button>
            ))}
          </div>

          {/* Content */}
          <div style={{
            flex: 1,
            overflow: 'auto'
          }}>
            {activeView === 'pipeline' && <PipelineView />}
            {activeView === 'today' && <TodayView />}
            {activeView === 'contact' && <ContactPanel />}
          </div>
        </>
      )}
    </div>
  );
};

export default FlowInboxPanel;
