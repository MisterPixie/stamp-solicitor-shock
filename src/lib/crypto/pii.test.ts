import assert from "node:assert/strict";
import { createCipheriv, randomBytes } from "node:crypto";

process.env.PII_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
delete process.env.PII_ENCRYPTION_KEY_PREVIOUS;

async function main() {
  const {
    encryptAesGcm,
    decryptAesGcm,
    encryptLeadContact,
    decryptLeadContact,
    blindIndexEmail,
    emailMatchesBlindIndex,
    isAesGcmCiphertext,
    loadPiiKeyRing,
  } = await import("./index");

  const cipher = encryptAesGcm("buyer@example.com");
  assert.ok(isAesGcmCiphertext(cipher));
  assert.notEqual(cipher, "buyer@example.com");
  assert.equal(decryptAesGcm(cipher), "buyer@example.com");

  // Distinct IVs → distinct ciphertext for same plaintext
  assert.notEqual(encryptAesGcm("same"), encryptAesGcm("same"));

  const sealed = encryptLeadContact({
    name: "Alex Buyer",
    email: " Alex@Example.com ",
    phone: "+44 7700 900123",
    postcode: "SW1A 1AA",
  });
  assert.ok(isAesGcmCiphertext(sealed.buyerEmail));
  assert.ok(isAesGcmCiphertext(sealed.buyerName));
  assert.ok(isAesGcmCiphertext(sealed.postcode));
  assert.ok(sealed.buyerPhone && isAesGcmCiphertext(sealed.buyerPhone));
  assert.ok(sealed.buyerEmailHash.length > 20);

  const plain = decryptLeadContact(sealed);
  assert.equal(plain.email, "alex@example.com");
  assert.equal(plain.name, "Alex Buyer");
  assert.equal(plain.phone, "+44 7700 900123");
  assert.equal(plain.postcode, "SW1A 1AA");

  assert.equal(
    blindIndexEmail("alex@example.com"),
    blindIndexEmail(" Alex@Example.com "),
  );
  assert.ok(emailMatchesBlindIndex("alex@example.com", sealed.buyerEmailHash));
  assert.equal(
    emailMatchesBlindIndex("other@example.com", sealed.buyerEmailHash),
    false,
  );

  // Legacy plaintext passthrough (pre-migration rows)
  assert.equal(decryptAesGcm("legacy@example.com"), "legacy@example.com");

  // Rotation: ciphertext sealed under previous key still decrypts
  const previousKey = Buffer.alloc(32, 3);
  const nextKey = Buffer.alloc(32, 9);
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", previousKey, iv);
  const enc = Buffer.concat([c.update("rotate-me", "utf8"), c.final()]);
  const tag = c.getAuthTag();
  const oldCipher = `v1:${Buffer.concat([iv, enc, tag]).toString("base64url")}`;

  process.env.PII_ENCRYPTION_KEY = nextKey.toString("base64");
  process.env.PII_ENCRYPTION_KEY_PREVIOUS = previousKey.toString("base64");
  const ring = loadPiiKeyRing();
  assert.equal(decryptAesGcm(oldCipher, ring), "rotate-me");

  const fresh = encryptAesGcm("new-data", ring);
  assert.equal(decryptAesGcm(fresh, ring), "new-data");

  // Tamper detection
  const tampered = fresh.slice(0, -2) + (fresh.endsWith("a") ? "b" : "a");
  assert.throws(() => decryptAesGcm(tampered, ring));

  console.log("crypto/pii.test.ts: ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
