import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeLicenseInput, verifyLicenseKey } from '../lib/license';

function getSampleTestKey(): string {
  const keyFile = path.resolve(process.cwd(), '.secrets', 'batches', 'test-keys-5.txt');
  const lines = fs.readFileSync(keyFile, 'utf8').trim().split(/\r?\n/);
  return lines[0];
}

describe('ECDSA P-256 License Verification', () => {
  it('accepts a valid signed test key and extracts serial & batch', async () => {
    const key = getSampleTestKey();
    const res = await verifyLicenseKey(key);
    expect(res.valid).toBe(true);
    expect(res.batch).toBe('TEST');
    expect(res.serial).toMatch(/^[A-F0-9]{8}$/);
  });

  it('normalizes surrounding whitespace and quotes', async () => {
    const key = getSampleTestKey();
    const messy = `  "${key}"\n `;
    expect(normalizeLicenseInput(messy)).toBe(key);
    const res = await verifyLicenseKey(messy);
    expect(res.valid).toBe(true);
  });

  it('rejects tampered signature', async () => {
    const key = getSampleTestKey();
    const lastChar = key.slice(-1);
    const tampered = key.slice(0, -1) + (lastChar === 'A' ? 'B' : 'A');
    const res = await verifyLicenseKey(tampered);
    expect(res.valid).toBe(false);
    expect(res.reason).toBe('signature');
  });

  it('rejects forged, empty, or malformed keys', async () => {
    expect((await verifyLicenseKey('')).valid).toBe(false);
    expect((await verifyLicenseKey('NOT-A-KEY')).valid).toBe(false);
    expect((await verifyLicenseKey('MOCARD-PRO-ZmFrZQ.ZmFrZQ')).valid).toBe(false);
  });
});
