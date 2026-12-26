import assert from "node:assert/strict";
import { test } from "node:test";
import { createKey, seal, tamper, unseal } from "../src/app/lib/seal.ts";

test("a sealed note reads back exactly", async () => {
  const key = await createKey();
  for (const text of ["Sore throat for two days.", "", "Señor Ñíguez, 37.2 °C 🤒"]) {
    assert.equal(await unseal(key, await seal(key, text)), text);
  }
});

test("the same note never seals to the same bytes", async () => {
  const key = await createKey();
  const [a, b] = await Promise.all([seal(key, "same"), seal(key, "same")]);
  assert.notDeepEqual(a.nonce, b.nonce);
  assert.notDeepEqual(a.data, b.data);
});

test("changing any single byte makes it unreadable", async () => {
  const key = await createKey();
  const sealed = await seal(key, "No fever.");
  for (let i = 0; i < sealed.data.length; i++) {
    await assert.rejects(unseal(key, tamper(sealed, i)));
  }
  assert.equal(await unseal(key, sealed), "No fever.");
});

test("another key can't read it", async () => {
  const sealed = await seal(await createKey(), "No fever.");
  await assert.rejects(unseal(await createKey(), sealed));
});
