import { initializeApp } from 'firebase/app'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'
import { getStorage, connectStorageEmulator, ref as storageChild } from 'firebase/storage'
import { getAuth, connectAuthEmulator } from 'firebase/auth'

const app = initializeApp({
      apiKey: "AIzaSyAVjzLAX7YzDSJueE2VxUxqDZawSZlJTt8",
      authDomain: "patrimoine-pontault-combault.firebaseapp.com",
      databaseURL: "https://patrimoine-pontault-combault.firebaseio.com",
      projectId: "patrimoine-pontault-combault",
      storageBucket: "gs://projet-app-a43c6.appspot.com",
      messagingSenderId: "1069741740602" })

export const db = getDatabase(app)
export const storage = getStorage(app)
export const auth = getAuth(app)

// Local dev (docker compose): talk to the Firebase emulators instead of prod
if (import.meta.env.VITE_USE_EMULATORS === 'true') {
  connectDatabaseEmulator(db, 'localhost', 9010)
  connectStorageEmulator(storage, 'localhost', 9209)
  connectAuthEmulator(auth, 'http://localhost:9109')
}

// Root reference of the storage bucket
export const storageRef = storageChild(storage)
