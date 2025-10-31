/**
 * PipelineView - Kanban-style pipeline for deals
 */

import React, { useState, useEffect } from 'react';
import { Deal, DealStage } from '@types/index';
import DealCard from './DealCard';

const STAGES: { id: DealStage; label: string; color: string }[] = [
  { id: 'new', label: 'New', color: '#94a3b8' },
  { id: 'contacted', label: 'Contacted', color: '#60a5fa' },
  { id: 'demo', label: 'Demo', color: '#a78bfa' },
  { id: 'proposal', label: 'Proposal', color: '#f59e0b' },
  { id: 'negotiation', label: 'Negotiation', color: '#10b981' },
  { id: 'closed-won', label: 'Won', color: '#22c55e' },
];

const PipelineView: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch deals from Firestore
    loadDeals();
  }, []);

  const loadDeals = async () => {
    // Mock data for now
    const mockDeals: Deal[] = [
      {
        id: '1',
        title: 'Acme Corp - Enterprise Plan',
        contactId: 'contact-1',
        stage: 'demo',
        value: 50000,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user-1'
      },
      {
        id: '2',
        title: 'TechStart Inc - Starter',
        contactId: 'contact-2',
        stage: 'new',
        value: 5000,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user-1'
      }
    ];

    setDeals(mockDeals);
    setLoading(false);
  };

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    e.dataTransfer.setData('dealId', dealId);
  };

  const handleDrop = (e: React.DragEvent, newStage: DealStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('dealId');

    setDeals(deals.map(deal =>
      deal.id === dealId ? { ...deal, stage: newStage, updatedAt: new Date() } : deal
    ));

    // TODO: Update deal in Firestore
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading pipeline...</div>;
  }

  return (
    <div style={{
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
          Pipeline ({deals.length} deals)
        </h3>
        <button style={{
          padding: '6px 12px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          fontSize: '12px',
          cursor: 'pointer',
          fontWeight: 500
        }}>
          + New Deal
        </button>
      </div>

      {STAGES.map(stage => {
        const stageDeals = deals.filter(d => d.stage === stage.id);

        return (
          <div
            key={stage.id}
            onDrop={(e) => handleDrop(e, stage.id)}
            onDragOver={handleDragOver}
            style={{
              background: '#f8fafc',
              borderRadius: '8px',
              padding: '12px',
              minHeight: '80px'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: stage.color
              }} />
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                {stage.label}
              </span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                ({stageDeals.length})
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stageDeals.map(deal => (
                <div
                  key={deal.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, deal.id)}
                >
                  <DealCard deal={deal} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PipelineView;
