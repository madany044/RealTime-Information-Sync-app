// ============================================================
// STEP 1: Replace this with YOUR Firebase project config
// Go to: https://console.firebase.google.com
// Project Settings → General → Your apps → Firebase SDK snippet
// ============================================================

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA*****SPbSTi1RRTURXsUYDc02GPw88js",
  authDomain: "live-auction-*****.firebaseapp.com",
  databaseURL: "https://live-auction-*****-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "live-auction-*****",
  storageBucket: "live-auction-*****.firebasestorage.app",
  messagingSenderId: "4605791***74",
  appId: "1:460579155574:web:276db6b947***62973957"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
