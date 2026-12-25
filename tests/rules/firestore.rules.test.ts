import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

/**
 * Run with Firebase Emulator Suite:
 *   npm run test:rules
 */
const HAS_EMULATOR = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!HAS_EMULATOR)('Firestore Security Rules – BẾP NHÀ', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: 'bep-nha-rules-test',
      firestore: { rules }
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'admins', 'admin-uid'), {
        uid: 'admin-uid',
        email: 'admin@bepnha.vn',
        role: 'owner'
      });
      await setDoc(doc(db, 'products', 'banh-chuoi'), {
        name: 'Bánh chuối',
        price: 5000,
        isVisible: true,
        isAvailable: true
      });
      await setDoc(doc(db, 'products', 'hidden-item'), {
        name: 'Món ẩn',
        price: 10000,
        isVisible: false,
        isAvailable: true
      });
      await setDoc(doc(db, 'orders', 'order-1'), {
        orderCode: 'BN-261225-AAAA',
        customerName: 'Khách A',
        phone: '0359478877',
        total: 10000,
        status: 'pending'
      });
    });
  });

  afterAll(async () => {
    await testEnv?.cleanup();
  });

  it('allows public read of visible products but blocks hidden products and writes', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'products', 'banh-chuoi')));
    await assertFails(getDoc(doc(anonDb, 'products', 'hidden-item')));
    await assertFails(updateDoc(doc(anonDb, 'products', 'banh-chuoi'), { price: 1 }));
  });

  it('blocks customers from reading or directly writing orders', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anonDb, 'orders', 'order-1')));
    await assertFails(
      setDoc(doc(anonDb, 'orders', 'fake-order'), {
        orderCode: 'FAKE',
        total: 0,
        status: 'completed'
      })
    );
  });

  it('allows authenticated admin to read orders and manage products, but blocks client writes to admins', async () => {
    const adminDb = testEnv.authenticatedContext('admin-uid').firestore();
    await assertSucceeds(getDoc(doc(adminDb, 'orders', 'order-1')));
    await assertSucceeds(getDoc(doc(adminDb, 'products', 'hidden-item')));
    await assertSucceeds(updateDoc(doc(adminDb, 'products', 'banh-chuoi'), { price: 6000 }));
    await assertFails(setDoc(doc(adminDb, 'admins', 'attacker'), { role: 'owner' }));
  });
});
