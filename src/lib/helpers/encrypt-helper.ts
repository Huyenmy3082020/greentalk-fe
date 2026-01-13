import { ENV } from "../configs";

/**
 * Chuyển đổi chuỗi PEM Public Key sang ArrayBuffer
 */
function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64Lines = pem
    .replace("-----BEGIN PUBLIC KEY-----", "")
    .replace("-----END PUBLIC KEY-----", "")
    .replace(/\s/g, "");
  const binaryDerString = window.atob(b64Lines);
  const binaryDer = new Uint8Array(binaryDerString.length);
  for (let i = 0; i < binaryDerString.length; i++) {
    binaryDer[i] = binaryDerString.charCodeAt(i);
  }
  return binaryDer.buffer;
}

/**
 * Encrypt data using RSA-OAEP with SHA-256
 *
 * @param value - The value to encrypt
 * @returns The encrypted value
 */
export async function encryptKey(value: string): Promise<string> {
  // 1. Fetch public key from server
  const res = await fetch(ENV.VITE_ENCRYPT_KEY_PUBLIC_PATH);
  if (!res.ok) {
    throw new Error(`Failed to fetch public key: ${res.statusText}`);
  }
  const pemKey = await res.text();

  // 2. Import key into Web Crypto
  const publicKeyBuffer = pemToArrayBuffer(pemKey);
  const cryptoKey = await window.crypto.subtle.importKey(
    "spki",
    publicKeyBuffer,
    {
      name: "RSA-OAEP",
      hash: "SHA-256",
    },
    false,
    ["encrypt"],
  );

  // 3. Encrypt data
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: "RSA-OAEP",
    },
    cryptoKey,
    data,
  );

  // 4. Convert result to Base64 to send to Backend
  return window.btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));
}
