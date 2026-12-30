// AES-256-GCM blob encryption + SHA-512 hashing.
// Web Crypto only — no React, no network.

/**
 * Encrypt a Blob with AES-256-GCM.
 * Returns a Blob containing: [salt(16) | iv(12) | ciphertext+tag]
 */
export async function encryptBlob(blob: Blob, password: string): Promise<Blob> {
  const enc = new TextEncoder();
  const data = new Uint8Array(await blob.arrayBuffer());

  const salt = crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data)
  );

  const packed = new Uint8Array(salt.length + iv.length + ciphertext.length);
  packed.set(salt, 0);
  packed.set(iv, salt.length);
  packed.set(ciphertext, salt.length + iv.length);

  return new Blob([packed], { type: "application/octet-stream" });
}

/**
 * Decrypt a Blob produced by encryptBlob.
 */
export async function decryptBlob(
  encrypted: Blob,
  password: string,
  mimeType = "audio/mpeg"
): Promise<Blob> {
  const enc = new TextEncoder();
  const packed = new Uint8Array(await encrypted.arrayBuffer());

  const salt = packed.slice(0, 16);
  const iv = packed.slice(16, 28);
  const ciphertext = packed.slice(28);

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );

  return new Blob([plaintext], { type: mimeType });
}

export async function hash512(input: string | Uint8Array): Promise<string> {
  const enc = new TextEncoder();
  const data: Uint8Array<ArrayBuffer> =
    typeof input === "string"
      ? (enc.encode(input) as Uint8Array<ArrayBuffer>)
      : (new Uint8Array(input) as Uint8Array<ArrayBuffer>);

  const digest = await crypto.subtle.digest("SHA-512", data);

  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}