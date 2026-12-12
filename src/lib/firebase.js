/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  computeStudentMetrics
} from "../data/ipuEngine";
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
var OperationType = /* @__PURE__ */ ((OperationType2) => {
  OperationType2["CREATE"] = "create";
  OperationType2["UPDATE"] = "update";
  OperationType2["DELETE"] = "delete";
  OperationType2["LIST"] = "list";
  OperationType2["GET"] = "get";
  OperationType2["WRITE"] = "write";
  return OperationType2;
})(OperationType || {});
function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
void testConnection();
function deterministicAvatarIndex(enrollmentNo) {
  let hash = 0;
  for (let i = 0; i < enrollmentNo.length; i++) {
    hash = (hash * 31 + enrollmentNo.charCodeAt(i)) % 1e4;
  }
  return Math.abs(hash) % 12;
}
function subscribeToAuth(cb) {
  return onAuthStateChanged(auth, cb);
}
async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}
async function signOutGoogle() {
  await signOut(auth);
}
function clampString(val, minLen, maxLen, fallback) {
  const clean = (val || "").trim().slice(0, maxLen);
  if (clean.length < minLen) return fallback.slice(0, maxLen);
  return clean;
}
function clampNumber(val, min, max) {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Number(val.toFixed(2))));
}
async function fetchCloudLeaderboardEntries() {
  const path = "leaderboard_entries";
  try {
    const q = query(
      collection(db, path),
      where("isPublic", "==", true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, "list" /* LIST */, path);
  }
}
async function syncStudentToCloudLeaderboard(student) {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (!/^[0-9]{11}$/.test(student.enrollmentNo)) return false;
  const metrics = computeStudentMetrics(student);
  const path = `leaderboard_entries/${student.enrollmentNo}`;
  const docRef = doc(db, "leaderboard_entries", student.enrollmentNo);
  const latestSgpa = metrics.semesterSummaries[metrics.semesterSummaries.length - 1]?.sgpa ?? metrics.cgpa;
  const sharedPayload = {
    displayName: clampString(student.name, 2, 80, "GGSIPU Student"),
    instituteCode: clampString(student.collegeCode, 1, 16, "000"),
    instituteShort: clampString(student.collegeShort, 2, 32, "GGSIPU"),
    programCode: clampString(student.programmeCode, 1, 16, "027"),
    programName: clampString(
      student.programmeShort || student.programmeName,
      2,
      80,
      "GGSIPU Programme"
    ),
    batch: clampString(String(student.batchYear || 2024), 4, 16, "2024"),
    cgpa: clampNumber(metrics.cgpa, 0, 10),
    latestSgpa: clampNumber(latestSgpa, 0, 10),
    percentage: clampNumber(metrics.ipuPercentage, 0, 100),
    totalCredits: clampNumber(metrics.earnedCredits, 0, 400),
    semesterCount: Math.min(12, Math.max(1, student.semesters.length)),
    avatarId: deterministicAvatarIndex(student.enrollmentNo),
    isPublic: true,
    updatedAt: serverTimestamp()
  };
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (existingData.ownerUid !== user.uid) {
        return false;
      }
      await updateDoc(docRef, sharedPayload);
    } else {
      await setDoc(docRef, {
        enrollmentNo: student.enrollmentNo,
        ownerUid: user.uid,
        ...sharedPayload,
        createdAt: serverTimestamp()
      });
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, "write" /* WRITE */, path);
  }
}
async function loadUserPreferences(uid) {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;
  const path = `user_preferences/${uid}`;
  try {
    const snap = await getDoc(doc(db, "user_preferences", uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
      linkedEnrollmentNo: typeof data.linkedEnrollmentNo === "string" ? data.linkedEnrollmentNo : ""
    };
  } catch (error) {
    handleFirestoreError(error, "get" /* GET */, path);
  }
}
async function saveUserPreferences(uid, bookmarks, linkedEnrollmentNo) {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const safeBookmarks = bookmarks.filter((b) => /^[0-9]{11}$/.test(b)).slice(0, 20);
  const safeLinked = /^[0-9]{11}$/.test(linkedEnrollmentNo) ? linkedEnrollmentNo : "";
  const path = `user_preferences/${uid}`;
  const ref = doc(db, "user_preferences", uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        linkedEnrollmentNo: safeLinked,
        bookmarks: safeBookmarks,
        acceptedTerms: true,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        uid,
        linkedEnrollmentNo: safeLinked,
        bookmarks: safeBookmarks,
        acceptedTerms: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, "write" /* WRITE */, path);
  }
}
export {
  OperationType,
  auth,
  db,
  deterministicAvatarIndex,
  fetchCloudLeaderboardEntries,
  handleFirestoreError,
  loadUserPreferences,
  saveUserPreferences,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuth,
  syncStudentToCloudLeaderboard
};
