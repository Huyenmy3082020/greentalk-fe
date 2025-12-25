import JSEncrypt from "jsencrypt";

import { ENV } from "../configs";

export async function encryptKey(value: string): Promise<string> {
  const res = await fetch(ENV.VITE_ENCRYPT_KEY_PUBLIC_PATH);
  if (!res.ok) {
    throw new Error(`Failed to fetch public key: ${res.statusText}`);
  }
  const publicKey = await res.text();
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey);

  const encrypted = encryptor.encrypt(value);
  if (!encrypted) {
    throw new Error("Encryption failed. Possibly due to invalid public key or value.");
  }

  return encrypted;
}
