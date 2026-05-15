import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyAuwOWmffHogqMYn6ijuYJlND5Kqo78DH0",
  authDomain: "imposter-biblico-8fe09.firebaseapp.com",
  databaseURL: "https://imposter-biblico-8fe09-default-rtdb.firebaseio.com",
  projectId: "imposter-biblico-8fe09",
  storageBucket: "imposter-biblico-8fe09.firebasestorage.app",
  messagingSenderId: "464232542946",
  appId: "1:464232542946:web:2e35771a9286052206e4bb",
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
