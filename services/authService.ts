
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { UserAccount, Role } from "../types";

class AuthService {
  async register(name: string, email: string, password: string): Promise<UserAccount> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    
    return {
      id: userCredential.user.uid,
      name: name,
      email: email,
      role: email === 'admin@gmail.com' ? 'ADMIN' : 'USER',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
    };
  }

  async login(email: string, password: string): Promise<UserAccount> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    return {
      id: user.uid,
      name: user.displayName || 'User',
      email: user.email || '',
      role: email === 'admin@gmail.com' ? 'ADMIN' : 'USER',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
    };
  }

  async googleLogin(): Promise<UserAccount> {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    return {
      id: user.uid,
      name: user.displayName || 'Google User',
      email: user.email || '',
      role: user.email === 'admin@gmail.com' ? 'ADMIN' : 'USER',
      avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
    };
  }

  async logout() {
    await signOut(auth);
  }

  onAuthUpdate(callback: (user: UserAccount | null) => void) {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        callback({
          id: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          role: user.email === 'admin@gmail.com' ? 'ADMIN' : 'USER',
          avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
        });
      } else {
        callback(null);
      }
    });
  }
}

export const authService = new AuthService();
