export async function validSignature(body, signature, secret) {
  if (!secret || !/^[0-9a-f]{64}$/.test(signature || '')) return false;
  const e = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', e.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, Uint8Array.from(signature.match(/../g), h => parseInt(h, 16)), e.encode(body));
}
