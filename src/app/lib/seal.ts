/** AES-256-GCM through the browser's own WebCrypto. */
export type Sealed = {
  /** Random per message, so the same note never encrypts to the same bytes twice. */
  nonce: Uint8Array<ArrayBuffer>;
  data: Uint8Array<ArrayBuffer>;
  /** Changes if a single bit of the data does. */
  tag: Uint8Array<ArrayBuffer>;
};

const TAG_BYTES = 16;

export const createKey = (): Promise<CryptoKey> =>
  crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);

export async function seal(key: CryptoKey, text: string): Promise<Sealed> {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const out = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, new TextEncoder().encode(text)),
  );
  return { nonce, data: out.slice(0, -TAG_BYTES), tag: out.slice(-TAG_BYTES) };
}

/** Rejects if the nonce, data or tag differ from what was sealed in any way. */
export async function unseal(key: CryptoKey, { nonce, data, tag }: Sealed): Promise<string> {
  const joined = new Uint8Array(data.length + tag.length);
  joined.set(data);
  joined.set(tag, data.length);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, joined);
  return new TextDecoder().decode(plain);
}

/** A copy with one bit of one byte changed. */
export function tamper(sealed: Sealed, index: number): Sealed {
  const data = sealed.data.slice();
  data[index] ^= 1;
  return { ...sealed, data };
}

export const toHex = (byte: number): string => byte.toString(16).padStart(2, "0");
