import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth';
import { auth } from '../Firebase/firebase.init';

const AuthProvider = ({ children }) => {
    const [user,setUser] = useState(null);
    //**-----FOR USER REGISTRATION-----
    const registerWithEmailPass = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    }
    const sendVerificationEmail = (user) => {
        return sendEmailVerification(user);
    }
    //**-----FOR USER LOGIN-----
    const loginWithEmailPass = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    }
    //**-----FOR SIGN UP WITH GOOGLE */
    const signInWithGoogle = () =>{
        const provider = new GoogleAuthProvider();
        return signInWithPopup(auth,provider);
    }
    //**-----FOR OVSERVE USER DATA */
    useEffect(()=> {
        const unSubscribe = onAuthStateChanged(auth,currentUser=> {
            setUser(currentUser);
        })
        return () => {
            unSubscribe();
        }
    },[])
    //**-----FOR UPDATE USER DATA */
  const updateUserProfile = async (updatedData) => {
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, updatedData);
      setUser((prev) => ({ ...prev, ...updatedData }));
    }
  };
//**-----FOR LOG OUT USER  */
  const logOutUser = () => {
    return signOut(auth)
  }
  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  }
    const userInfo = {
        user,
        registerWithEmailPass,
        sendVerificationEmail,
        signInWithGoogle,
        loginWithEmailPass,
        updateUserProfile,
        logOutUser,
        resetPassword,
        setUser
    }
    return (
        <AuthContext value={userInfo}>
            {children}
        </AuthContext>
    );
};

export default AuthProvider;