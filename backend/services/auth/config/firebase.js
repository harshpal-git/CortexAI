import admin from "firebase-admin";
import fs from "node:fs";

export function getFirebaseAdmin() {
  if (admin.apps.length) return admin;
  const file = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!file || !fs.existsSync(file)) {
    throw new Error("Firebase Admin service account file is missing. Set FIREBASE_SERVICE_ACCOUNT_PATH.");
  }
  const serviceAccount = JSON.parse(fs.readFileSync(file, "utf8"));
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  return admin;
}
