/**
 * DealCard - Individual deal card in pipeline
 */

import React from 'react';
import { Deal } from '@types/index';

interface DealCardProps {
  deal: Deal;
}

const DealCard: React.FC<DealCardProps> = ({ deal }) => {
  const formatCurrency = (value: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div style={{
      background: 'white',
      padding: '12px',
      borderRadius: '6px',
      border: '1px solid #e2e8f0',
      cursor: 'grab',
      transition: 'all 0.2s',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
    }}
    >
      <div style={{
        fontSize: '13px',
        fontWeight: 600,
        color: '#1e293b',
        marginBottom: '8px',
        lineHeight: '1.4'
      }}>
        {deal.title}
      </div>

      {deal.value && (
        <div style={{
          fontSize: '16px',
          fontWeight: 700,
          color: '#667eea',
          marginBottom: '8px'
        }}>
          {formatCurrency(deal.value, deal.currency || 'USD')}
        </div>
      )}

      {deal.nextStep && (
        <div style={{
          fontSize: '11px',
          color: '#64748b',
          background: '#f1f5f9',
          padding: '4px 8px',
          borderRadius: '4px',
          marginTop: '8px'
        }}>
          Next: {deal.nextStep.description || deal.nextStep.action}
        </div>
      )}

      {deal.tags && deal.tags.length > 0 && (
        <div style={{
          display: 'flex',
          gap: '4px',
          marginTop: '8px',
          flexWrap: 'wrap'
        }}>
          {deal.tags.map(tag => (
            <span
              key={tag}
              style={{
                fontSize: '10px',
                background: '#e0e7ff',
                color: '#4338ca',
                padding: '2px 6px',
                borderRadius: '3px',
                fontWeight: 500
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default DealCard;
