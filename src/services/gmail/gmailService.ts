/**
 * Gmail API Service
 * Handles all interactions with Gmail API
 */

import { GmailThread, GmailMessage } from '@types/index';

const GMAIL_API_BASE = 'https://www.googleapis.com/gmail/v1/users/me';

export class GmailService {
  private token: string | null = null;

  async getAuthToken(): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (token) {
          this.token = token;
          resolve(token);
        } else {
          reject(new Error('No token received'));
        }
      });
    });
  }

  private async ensureToken(): Promise<string> {
    if (!this.token) {
      return await this.getAuthToken();
    }
    return this.token;
  }

  private async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const token = await this.ensureToken();

    const response = await fetch(`${GMAIL_API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options?.headers
      }
    });

    if (!response.ok) {
      throw new Error(`Gmail API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get recent threads from inbox
   */
  async getThreads(maxResults: number = 20): Promise<{ threads: Array<{ id: string; snippet: string }> }> {
    return this.makeRequest(`/threads?maxResults=${maxResults}`);
  }

  /**
   * Get a specific thread with all messages
   */
  async getThread(threadId: string): Promise<GmailThread> {
    return this.makeRequest(`/threads/${threadId}?format=full`);
  }

  /**
   * Get a specific message
   */
  async getMessage(messageId: string): Promise<GmailMessage> {
    return this.makeRequest(`/messages/${messageId}?format=full`);
  }

  /**
   * Send an email
   */
  async sendEmail(to: string, subject: string, body: string, threadId?: string): Promise<void> {
    const email = [
      `To: ${to}`,
      `Subject: ${subject}`,
      threadId ? `In-Reply-To: ${threadId}` : '',
      '',
      body
    ].join('\n');

    const encodedEmail = btoa(email).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    await this.makeRequest('/messages/send', {
      method: 'POST',
      body: JSON.stringify({
        raw: encodedEmail
      })
    });
  }

  /**
   * Modify message labels (e.g., mark as read, archive)
   */
  async modifyLabels(messageId: string, addLabels?: string[], removeLabels?: string[]): Promise<void> {
    await this.makeRequest(`/messages/${messageId}/modify`, {
      method: 'POST',
      body: JSON.stringify({
        addLabelIds: addLabels,
        removeLabelIds: removeLabels
      })
    });
  }

  /**
   * Watch for changes (for real-time sync)
   */
  async watch(topicName: string): Promise<{ historyId: string; expiration: string }> {
    return this.makeRequest('/watch', {
      method: 'POST',
      body: JSON.stringify({
        topicName,
        labelIds: ['INBOX']
      })
    });
  }

  /**
   * Get email body from message
   */
  getEmailBody(message: GmailMessage): string {
    if (message.payload.body?.data) {
      return this.decodeBase64(message.payload.body.data);
    }

    // Check parts for multipart messages
    if (message.payload.parts) {
      for (const part of message.payload.parts) {
        if (part.mimeType === 'text/plain' && part.body?.data) {
          return this.decodeBase64(part.body.data);
        }
      }

      // Fallback to HTML if plain text not found
      for (const part of message.payload.parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          return this.decodeBase64(part.body.data);
        }
      }
    }

    return '';
  }

  /**
   * Get header value from message
   */
  getHeader(message: GmailMessage, headerName: string): string | undefined {
    const header = message.payload.headers.find(
      h => h.name.toLowerCase() === headerName.toLowerCase()
    );
    return header?.value;
  }

  private decodeBase64(data: string): string {
    // Gmail uses URL-safe base64
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
    return atob(base64);
  }
}

export default new GmailService();
