import { initializeApp } from 'firebase/app';
import {
    createUserWithEmailAndPassword,
    initializeAuth,
    inMemoryPersistence,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from 'firebase/auth';
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from 'firebase/firestore';

// Firebase Console dan olingan config
const firebaseConfig = {
  apiKey: 'AIzaSyAacpXu7zAwRUk-GUOM868eW88vvoodPbQ',
  authDomain: 'asadbek-fa223.firebaseapp.com',
  projectId: 'asadbek-fa223',
  storageBucket: 'asadbek-fa223.firebasestorage.app',
  messagingSenderId: '545147389548',
  appId: '1:545147389548:web:38ad2c9631a4b7992f7a49',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth - in-memory persistence (native storage hozir APK da yo'q)
// Yangi APK build qilganda AsyncStorage ga o'tkazamiz
export const auth = initializeAuth(app, {
  persistence: inMemoryPersistence,
});

// Firestore
export const db = getFirestore(app);

// ==================== AUTH FUNCTIONS ====================

export async function registerUser(name: string, email: string, password: string) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Profile yangilash
  await updateProfile(user, {
    displayName: name,
    photoURL: `https://getstream.io/random_png/?name=${encodeURIComponent(name)}`,
  });

  // Firestore da user yaratish
  await setDoc(doc(db, 'users', user.uid), {
    id: user.uid,
    name,
    email: email.toLowerCase(),
    image: `https://getstream.io/random_png/?name=${encodeURIComponent(name)}`,
    online: true,
    lastSeen: serverTimestamp(),
    createdAt: serverTimestamp(),
  });

  return user;
}

export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);

  // Online status yangilash
  await updateDoc(doc(db, 'users', userCredential.user.uid), {
    online: true,
    lastSeen: serverTimestamp(),
  });

  return userCredential.user;
}

export async function logoutUser() {
  const user = auth.currentUser;
  if (user) {
    await updateDoc(doc(db, 'users', user.uid), {
      online: false,
      lastSeen: serverTimestamp(),
    });
  }
  await signOut(auth);
}

// ==================== USER FUNCTIONS ====================

export async function getUserProfile(uid: string) {
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

export async function getAllRegisteredUsers() {
  const q = query(collection(db, 'users'), orderBy('name'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function subscribeToUsers(callback: (users: any[]) => void) {
  const q = query(collection(db, 'users'), orderBy('name'));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(users);
  });
}

export async function setUserOnline(uid: string, online: boolean) {
  await updateDoc(doc(db, 'users', uid), {
    online,
    lastSeen: serverTimestamp(),
  });
}

// ==================== MESSAGES FUNCTIONS ====================

function getChatId(uid1: string, uid2: string): string {
  // Alphabetically sorted to ensure same chat ID for both users
  return [uid1, uid2].sort().join('_');
}

export async function sendMessage(fromUid: string, toUid: string, text: string) {
  const chatId = getChatId(fromUid, toUid);

  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderId: fromUid,
    text,
    createdAt: serverTimestamp(),
  });

  // Last message update
  await setDoc(doc(db, 'chats', chatId), {
    participants: [fromUid, toUid],
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
  }, { merge: true });
}

export function subscribeToMessages(
  uid1: string,
  uid2: string,
  callback: (messages: any[]) => void
) {
  const chatId = getChatId(uid1, uid2);
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.() ?? new Date(),
    }));
    callback(messages);
  });
}

// ==================== CALL HISTORY ====================

export async function saveCallHistory(
  callerId: string,
  receiverId: string,
  type: 'audio' | 'video',
  duration?: number
) {
  await addDoc(collection(db, 'callHistory'), {
    callerId,
    receiverId,
    type,
    duration: duration ?? 0,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToCallHistory(uid: string, callback: (calls: any[]) => void) {
  const q = query(
    collection(db, 'callHistory'),
    where('callerId', '==', uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const calls = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.() ?? new Date(),
    }));
    callback(calls);
  });
}
