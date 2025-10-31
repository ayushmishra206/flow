/**
 * ContactPanel - View and manage contacts
 */

import React, { useState, useEffect } from 'react';
import { Contact } from '@types/index';

const ContactPanel: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    // Mock data for now
    const mockContacts: Contact[] = [
      {
        id: 'contact-1',
        email: 'sarah@acmecorp.com',
        firstName: 'Sarah',
        lastName: 'Johnson',
        fullName: 'Sarah Johnson',
        title: 'VP of Sales',
        company: 'Acme Corp',
        source: 'auto-detected',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user-1'
      },
      {
        id: 'contact-2',
        email: 'john@techstart.io',
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        title: 'Founder',
        company: 'TechStart Inc',
        source: 'auto-detected',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user-1'
      }
    ];

    setContacts(mockContacts);
    setLoading(false);
  };

  const filteredContacts = contacts.filter(contact => {
    const query = searchQuery.toLowerCase();
    return (
      contact.fullName?.toLowerCase().includes(query) ||
      contact.email.toLowerCase().includes(query) ||
      contact.company?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading contacts...</div>;
  }

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Search contacts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            fontSize: '13px',
            outline: 'none',
            transition: 'border-color 0.2s'
          }}
        />
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
      }}>
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
          Contacts ({filteredContacts.length})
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
          + Add
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredContacts.map(contact => (
          <div
            key={contact.id}
            style={{
              background: 'white',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#f8fafc';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'white';
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 600,
                fontSize: '14px'
              }}>
                {contact.firstName?.[0] || contact.email[0].toUpperCase()}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1e293b',
                  marginBottom: '2px'
                }}>
                  {contact.fullName || contact.email}
                </div>

                {contact.title && contact.company && (
                  <div style={{
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    {contact.title} at {contact.company}
                  </div>
                )}

                <div style={{
                  fontSize: '11px',
                  color: '#94a3b8',
                  marginTop: '2px'
                }}>
                  {contact.email}
                </div>
              </div>
            </div>

            {contact.source === 'auto-detected' && (
              <div style={{
                fontSize: '10px',
                color: '#667eea',
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span>✨</span>
                Auto-detected
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactPanel;
