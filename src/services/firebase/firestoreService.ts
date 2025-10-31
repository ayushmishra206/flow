/**
 * Firestore Service
 * Handles all database operations for contacts, deals, tasks, etc.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  onSnapshot,
  QueryConstraint
} from 'firebase/firestore';
import { db } from './config';
import { Contact, Deal, EmailActivity, EmailTemplate, Task } from '@types/index';

export class FirestoreService {
  // Collections
  private contactsCollection = 'contacts';
  private dealsCollection = 'deals';
  private activitiesCollection = 'activities';
  private templatesCollection = 'templates';
  private tasksCollection = 'tasks';

  /**
   * CONTACTS
   */
  async getContacts(userId: string): Promise<Contact[]> {
    const q = query(
      collection(db, this.contactsCollection),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => this.docToContact(doc));
  }

  async getContact(contactId: string): Promise<Contact | null> {
    const docRef = doc(db, this.contactsCollection, contactId);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? this.docToContact(docSnap) : null;
  }

  async createContact(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>): Promise<Contact> {
    const docRef = await addDoc(collection(db, this.contactsCollection), {
      ...contact,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });

    const newContact = await this.getContact(docRef.id);
    if (!newContact) throw new Error('Failed to create contact');

    return newContact;
  }

  async updateContact(contactId: string, updates: Partial<Contact>): Promise<void> {
    const docRef = doc(db, this.contactsCollection, contactId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  async deleteContact(contactId: string): Promise<void> {
    const docRef = doc(db, this.contactsCollection, contactId);
    await deleteDoc(docRef);
  }

  async findContactByEmail(email: string, userId: string): Promise<Contact | null> {
    const q = query(
      collection(db, this.contactsCollection),
      where('email', '==', email.toLowerCase()),
      where('userId', '==', userId),
      limit(1)
    );

    const snapshot = await getDocs(q);
    return snapshot.empty ? null : this.docToContact(snapshot.docs[0]);
  }

  /**
   * DEALS
   */
  async getDeals(userId: string): Promise<Deal[]> {
    const q = query(
      collection(db, this.dealsCollection),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => this.docToDeal(doc));
  }

  async getDeal(dealId: string): Promise<Deal | null> {
    const docRef = doc(db, this.dealsCollection, dealId);
    const docSnap = await getDoc(docRef);

    return docSnap.exists() ? this.docToDeal(docSnap) : null;
  }

  async createDeal(deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>): Promise<Deal> {
    const docRef = await addDoc(collection(db, this.dealsCollection), {
      ...deal,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });

    const newDeal = await this.getDeal(docRef.id);
    if (!newDeal) throw new Error('Failed to create deal');

    return newDeal;
  }

  async updateDeal(dealId: string, updates: Partial<Deal>): Promise<void> {
    const docRef = doc(db, this.dealsCollection, dealId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  async deleteDeal(dealId: string): Promise<void> {
    const docRef = doc(db, this.dealsCollection, dealId);
    await deleteDoc(docRef);
  }

  /**
   * TASKS
   */
  async getTasks(userId: string, includeCompleted: boolean = false): Promise<Task[]> {
    const constraints: QueryConstraint[] = [
      where('userId', '==', userId),
      orderBy('dueDate', 'asc')
    ];

    if (!includeCompleted) {
      constraints.push(where('completed', '==', false));
    }

    const q = query(collection(db, this.tasksCollection), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => this.docToTask(doc));
  }

  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const docRef = await addDoc(collection(db, this.tasksCollection), {
      ...task,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });

    const docSnap = await getDoc(docRef);
    return this.docToTask(docSnap);
  }

  async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
    const docRef = doc(db, this.tasksCollection, taskId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  /**
   * EMAIL TEMPLATES
   */
  async getTemplates(userId: string): Promise<EmailTemplate[]> {
    const q = query(
      collection(db, this.templatesCollection),
      where('userId', '==', userId),
      orderBy('usageCount', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => this.docToTemplate(doc));
  }

  async createTemplate(template: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>): Promise<EmailTemplate> {
    const docRef = await addDoc(collection(db, this.templatesCollection), {
      ...template,
      usageCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });

    const docSnap = await getDoc(docRef);
    return this.docToTemplate(docSnap);
  }

  /**
   * REAL-TIME SUBSCRIPTIONS
   */
  subscribeToDeals(userId: string, callback: (deals: Deal[]) => void): () => void {
    const q = query(
      collection(db, this.dealsCollection),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const deals = snapshot.docs.map(doc => this.docToDeal(doc));
      callback(deals);
    });
  }

  subscribeToTasks(userId: string, callback: (tasks: Task[]) => void): () => void {
    const q = query(
      collection(db, this.tasksCollection),
      where('userId', '==', userId),
      where('completed', '==', false),
      orderBy('dueDate', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => this.docToTask(doc));
      callback(tasks);
    });
  }

  /**
   * HELPER METHODS
   */
  private docToContact(doc: any): Contact {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
      lastContactedAt: data.lastContactedAt?.toDate()
    };
  }

  private docToDeal(doc: any): Deal {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
      closedAt: data.closedAt?.toDate(),
      expectedCloseDate: data.expectedCloseDate?.toDate(),
      nextStep: data.nextStep ? {
        ...data.nextStep,
        dueDate: data.nextStep.dueDate?.toDate(),
        completedAt: data.nextStep.completedAt?.toDate()
      } : undefined
    };
  }

  private docToTask(doc: any): Task {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      dueDate: data.dueDate?.toDate(),
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
      completedAt: data.completedAt?.toDate()
    };
  }

  private docToTemplate(doc: any): EmailTemplate {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate()
    };
  }
}

export default new FirestoreService();
