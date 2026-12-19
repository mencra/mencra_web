/** MenCra signs what it sends to a custom website with its own private key; the website checks it with the public key,
 *  which is not a secret. So a customer has nothing to store on their server. The key pair comes from the credentials
 *  key both servers already hold. Server-only. Same code in agent-server/src/lib/publishSignature.ts. */
import crypto from "crypto";

export const SIGNATURE_HEADER = "X-MenCra-Signature-Ed25519";

function privateKey(): crypto.KeyObject {
  const hex = process.env.CREDENTIALS_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) throw new Error("CREDENTIALS_ENCRYPTION_KEY missing or not a 64-char hex string");
  const seed = crypto.createHmac("sha256", Buffer.from(hex, "hex")).update("mencra-publish-ed25519-v1").digest();
  // The fixed PKCS8 header of an Ed25519 key, followed by its 32-byte seed.
  return crypto.createPrivateKey({ key: Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), seed]), format: "der", type: "pkcs8" });
}

export const publicKey = (): string => crypto.createPublicKey(privateKey()).export({ format: "der", type: "spki" }).toString("base64");

export const signature = (body: string): string => crypto.sign(null, Buffer.from(body), privateKey()).toString("base64");
