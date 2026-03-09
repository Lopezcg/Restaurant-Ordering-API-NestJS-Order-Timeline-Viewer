/**
 * Utility to mask PII (Personally Identifiable Information) in logs
 */

const PII_FIELDS = ['email', 'phone', 'phoneNumber', 'address', 'creditCard', 'ssn', 'userId'];

export function maskPII(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => maskPII(item));
  }

  const masked: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    // Check if field contains PII
    if (PII_FIELDS.some(piiField => lowerKey.includes(piiField.toLowerCase()))) {
      masked[key] = maskValue(value);
    } else if (typeof value === 'object') {
      masked[key] = maskPII(value);
    } else {
      masked[key] = value;
    }
  }

  return masked;
}

function maskValue(value: any): string {
  if (value === null || value === undefined) {
    return '***';
  }
  
  const str = String(value);
  if (str.length <= 4) {
    return '***';
  }
  
  // Show last 4 characters, mask the rest
  return '*'.repeat(str.length - 4) + str.slice(-4);
}

export function safeStringify(obj: any): string {
  try {
    return JSON.stringify(maskPII(obj));
  } catch (error) {
    return '[Unable to stringify object]';
  }
}
