import { firebaseConfig } from './firebase-config.js';

const FIREBASE_SDK_VERSION = "10.12.2";
const isDummyConfig = firebaseConfig.apiKey === "YOUR_API_KEY";

export const usingMockMode = isDummyConfig;

let realDbPromise = null;

async function getRealDb() {
  if (!realDbPromise) {
    realDbPromise = (async () => {
      const { initializeApp } = await import(
        `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`
      );
      const { getDatabase } = await import(
        `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-database.js`
      );
      const app = initializeApp(firebaseConfig);
      return getDatabase(app);
    })();
  }
  return realDbPromise;
}

/**
 * Record an attendance event for a given name.
 * @param {string} name
 * @param {string} status - e.g. "hadir" (present)
 * @returns {Promise<{mock: boolean}>}
 */
export async function recordAttendance(name, status) {
  const timestamp = Date.now();
  const record = { status, timestamp };

  if (isDummyConfig) {
    const all = JSON.parse(localStorage.getItem("mockAttendance") || "{}");
    all[name] = record;
    localStorage.setItem("mockAttendance", JSON.stringify(all));
    console.log("[MOCK FIREBASE] attendance/" + name, record);
    return { mock: true };
  }

  const { ref, set } = await import(
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-database.js`
  );
  const db = await getRealDb();
  await set(ref(db, "attendance/" + encodeURIComponent(name)), record);
  return { mock: false };
}
