/**
 * Contacts hook
 * Manages contact state and operations
 */

import { useState, useEffect } from 'react';
import { Contact } from '@types/index';
import firestoreService from '@services/firebase/firestoreService';

export function useContacts(userId: string | null) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setContacts([]);
      setLoading(false);
      return;
    }

    loadContacts();
  }, [userId]);

  const loadContacts = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const fetchedContacts = await firestoreService.getContacts(userId);
      setContacts(fetchedContacts);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createContact = async (contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newContact = await firestoreService.createContact(contactData);
      setContacts((prev) => [newContact, ...prev]);
      return newContact;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateContact = async (contactId: string, updates: Partial<Contact>) => {
    try {
      await firestoreService.updateContact(contactId, updates);
      setContacts((prev) =>
        prev.map((contact) =>
          contact.id === contactId ? { ...contact, ...updates } : contact
        )
      );
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const findByEmail = async (email: string): Promise<Contact | null> => {
    if (!userId) return null;

    try {
      return await firestoreService.findContactByEmail(email, userId);
    } catch (err: any) {
      setError(err.message);
      return null;
    }
  };

  return {
    contacts,
    loading,
    error,
    createContact,
    updateContact,
    findByEmail,
    refresh: loadContacts
  };
}
