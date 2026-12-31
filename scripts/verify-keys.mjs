import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const batchesDir = path.join(rootDir, '.secrets', 'batches');
const publicKeyTsPath = path.join(rootDir, 'src', 'config', 'license-public-key.ts');

const subtle = globalThis.crypto.subtle;

function fromBase64Url(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  return Buffer.from(b64, 'base64');
}

function loadPublicJwk() {
  const content = fs.readFileSync(publicKeyTsPath, 'utf8');
  const match = content.match(/LICENSE_PUBLIC_JWK:\s*JsonWebKey\s*=\s*(\{[\s\S]*?\});/);
  if (!match) {
    throw new Error('Could not parse LICENSE_PUBLIC_JWK from src/config/license-public-key.ts');
  }
  return JSON.parse(match[1]);
}

async function verifyKey(publicKey, rawKey) {
  const trimmed = rawKey.trim();
  if (!trimmed.startsWith('MOCARD-PRO-')) return false;
  const body = trimmed.slice('MOCARD-PRO-'.length);
  const parts = body.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const payloadBytes = fromBase64Url(payloadB64);
  const sigBytes = fromBase64Url(sigB64);
  const payloadStr = payloadBytes.toString('utf8');
  const segments = payloadStr.split('|');
  if (segments.length !== 4 || segments[0] !== 'v1' || segments[1] !== 'pro') return false;

  return subtle.verify(
    { name: 'ECDSA', hash: { name: 'SHA-256' } },
    publicKey,
    sigBytes,
    new TextEncoder().encode(payloadStr)
  );
}

async function main() {
  const publicJwk = loadPublicJwk();
  const publicKey = await subtle.importKey(
    'jwk',
    publicJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify']
  );

  const files = ['gumroad-keys-500.txt', 'domestic-keys-500.txt', 'test-keys-5.txt'];
  let totalChecked = 0;

  for (const file of files) {
    const lines = fs
      .readFileSync(path.join(batchesDir, file), 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      const ok = await verifyKey(publicKey, line);
      if (!ok) {
        throw new Error(`Verification failed for key in ${file}: ${line}`);
      }
      totalChecked++;
    }
    console.log(`Verified ${lines.length} keys in ${file}`);
  }

  // Negative tests: tampered & forged keys must fail
  const sample = fs
    .readFileSync(path.join(batchesDir, 'test-keys-5.txt'), 'utf8')
    .trim()
    .split(/\r?\n/)[0];
  const tampered = sample.slice(0, -1) + (sample.endsWith('A') ? 'B' : 'A');
  if (await verifyKey(publicKey, tampered)) {
    throw new Error('SECURITY FAILURE: Tampered key passed verification!');
  }
  if (await verifyKey(publicKey, 'MOCARD-PRO-ZmFrZQ.ZmFrZQ')) {
    throw new Error('SECURITY FAILURE: Forged key passed verification!');
  }

  console.log(`All ${totalChecked} keys verified and tampered/forged checks rejected.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
