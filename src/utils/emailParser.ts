/**
 * Email parsing utilities
 * Extracts contact information from email signatures and headers
 */

import { Contact } from '@types/index';

interface ParsedContact {
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  title?: string;
  company?: string;
  phone?: string;
}

/**
 * Parse email signature to extract contact details
 */
export function parseEmailSignature(emailBody: string): Partial<ParsedContact> | null {
  const contact: Partial<ParsedContact> = {};

  // Extract phone number (various formats)
  const phoneRegex = /(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/;
  const phoneMatch = emailBody.match(phoneRegex);
  if (phoneMatch) {
    contact.phone = phoneMatch[0].trim();
  }

  // Extract job title (common patterns)
  const titlePatterns = [
    /(?:Title|Position|Role):\s*(.+?)(?:\n|$)/i,
    /\b(VP|Director|Manager|CEO|CTO|CFO|COO|President|Founder|Head of|Lead)\b[^\n]{0,40}/i
  ];

  for (const pattern of titlePatterns) {
    const match = emailBody.match(pattern);
    if (match) {
      contact.title = match[1] || match[0];
      contact.title = contact.title.trim();
      break;
    }
  }

  // Extract company name
  const companyPatterns = [
    /(?:Company|Organization):\s*(.+?)(?:\n|$)/i,
    /(?:at|@)\s+([A-Z][a-zA-Z0-9\s&.]+(?:Inc|LLC|Corp|Ltd|Co)\.?)/
  ];

  for (const pattern of companyPatterns) {
    const match = emailBody.match(pattern);
    if (match) {
      contact.company = match[1].trim();
      break;
    }
  }

  return Object.keys(contact).length > 0 ? contact : null;
}

/**
 * Parse name from email address
 */
export function parseNameFromEmail(email: string): { firstName?: string; lastName?: string; fullName?: string } {
  const [localPart] = email.split('@');

  // Handle common patterns like firstname.lastname or firstname_lastname
  const nameParts = localPart.split(/[._-]/);

  if (nameParts.length >= 2) {
    const firstName = capitalizeFirst(nameParts[0]);
    const lastName = capitalizeFirst(nameParts[1]);

    return {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`
    };
  }

  return {
    fullName: capitalizeFirst(localPart)
  };
}

/**
 * Extract contact from Gmail message headers
 */
export function extractContactFromHeaders(headers: Array<{ name: string; value: string }>): Partial<Contact> {
  const fromHeader = headers.find(h => h.name.toLowerCase() === 'from');

  if (!fromHeader) {
    return {};
  }

  const emailMatch = fromHeader.value.match(/<(.+?)>/);
  const email = emailMatch ? emailMatch[1] : fromHeader.value;

  const nameMatch = fromHeader.value.match(/^"?(.+?)"?\s*</);
  let fullName = nameMatch ? nameMatch[1].trim() : undefined;

  // Parse name from email if not in headers
  if (!fullName) {
    const parsed = parseNameFromEmail(email);
    fullName = parsed.fullName;
  }

  return {
    email: email.toLowerCase(),
    fullName,
    source: 'auto-detected'
  };
}

/**
 * Detect if an email conversation looks like a deal
 */
export function detectDealIntent(subject: string, body: string): {
  isDeal: boolean;
  keywords: string[];
  confidence: number;
} {
  const dealKeywords = [
    'pricing', 'quote', 'proposal', 'demo', 'meeting', 'schedule',
    'interested', 'purchase', 'buy', 'contract', 'agreement',
    'trial', 'subscription', 'plan', 'features', 'requirements'
  ];

  const foundKeywords: string[] = [];
  const combinedText = `${subject} ${body}`.toLowerCase();

  for (const keyword of dealKeywords) {
    if (combinedText.includes(keyword)) {
      foundKeywords.push(keyword);
    }
  }

  const confidence = Math.min(foundKeywords.length / 3, 1);

  return {
    isDeal: foundKeywords.length >= 2,
    keywords: foundKeywords,
    confidence
  };
}

/**
 * Generate deal title from email subject
 */
export function generateDealTitle(subject: string, contactName?: string, company?: string): string {
  // Remove common email prefixes
  let title = subject.replace(/^(re:|fwd:|fw:)\s*/gi, '').trim();

  // If we have company name, use it
  if (company) {
    return `${company} - ${title}`;
  }

  // If we have contact name, use it
  if (contactName) {
    return `${contactName} - ${title}`;
  }

  return title;
}

// Helper functions
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
