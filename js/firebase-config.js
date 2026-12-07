// การตั้งค่าเชื่อมต่อฐานข้อมูลออนไลน์ของโปรเจกต์ mong-mode-friends
const firebaseConfig = {
  apiKey: "AIzaSyBgD_URzpcU3JANaFH70cjtchA_f01BOS8",
  authDomain: "mong-mode-friends.firebaseapp.com",
  projectId: "mong-mode-friends",
  storageBucket: "mong-mode-friends.firebasestorage.app",
  messagingSenderId: "1046824365962",
  appId: "1:1046824365962:web:d3af17cb456287e1cb6273",
  measurementId: "G-0988VJ2KDZ"
};

window.db = null;
try {
  if (typeof firebase !== "undefined") {
    firebase.initializeApp(firebaseConfig);
    window.db = firebase.firestore();
  }
} catch (err) {
  console.warn("Firebase init warning:", err);
}
