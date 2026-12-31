import { LICENSE_PUBLIC_JWK } from '../config/license-public-key';

export const LICENSE_STORAGE_KEY = 'mocard_pro_license_v1';

export interface LicenseVerificationResult {
  valid: boolean;
  serial?: string;
  batch?: string;
  reason?: 'empty' | 'format' | 'signature';
}

function fromBase64Url(input: string): Uint8Array {
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) {
    b64 += '=';
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function normalizeLicenseInput(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/\s+/g, '');
}

let cachedVerifyKey: CryptoKey | null = null;

async function getVerifyKey(): Promise<CryptoKey> {
  if (cachedVerifyKey) return cachedVerifyKey;
  cachedVerifyKey = await globalThis.crypto.subtle.importKey(
    'jwk',
    LICENSE_PUBLIC_JWK,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify']
  );
  return cachedVerifyKey;
}

export async function verifyLicenseKey(rawKey: string): Promise<LicenseVerificationResult> {
  const key = normalizeLicenseInput(rawKey);
  if (!key) {
    return { valid: false, reason: 'empty' };
  }
  if (!key.startsWith('MOCARD-PRO-')) {
    return { valid: false, reason: 'format' };
  }
  const body = key.slice('MOCARD-PRO-'.length);
  const parts = body.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: 'format' };
  }

  try {
    const payloadBytes = fromBase64Url(parts[0]);
    const sigBytes = fromBase64Url(parts[1]);
    const payloadStr = new TextDecoder().decode(payloadBytes);
    const segments = payloadStr.split('|');

    if (segments.length !== 4 || segments[0] !== 'v1' || segments[1] !== 'pro') {
      return { valid: false, reason: 'format' };
    }

    const verifyKey = await getVerifyKey();
    const ok = await globalThis.crypto.subtle.verify(
      { name: 'ECDSA', hash: { name: 'SHA-256' } },
      verifyKey,
      sigBytes as BufferSource,
      new TextEncoder().encode(payloadStr)
    );

    if (!ok) {
      return { valid: false, reason: 'signature' };
    }

    return {
      valid: true,
      serial: segments[2],
      batch: segments[3],
    };
  } catch {
    return { valid: false, reason: 'format' };
  }
}

export function loadStoredLicenseKey(): string | null {
  try {
    return localStorage.getItem(LICENSE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveStoredLicenseKey(key: string): void {
  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, normalizeLicenseInput(key));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredLicenseKey(): void {
  try {
    localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
