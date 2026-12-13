import AuthShell from '@/Components/auth/AuthShell';
import RegisterForm from '@/Components/auth/RegisterForm';

import { useContext, useState } from 'react';
import { useNavigate } from 'react-router';
import { AuthContext } from '@/context/AuthContext';
import Swal from 'sweetalert2';



export default function RegisterPage() {
   const {
       registerWithEmailPass,
       sendVerificationEmail,
       updateUserProfile,
       setUser,
       signInWithGoogle,
   } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [authError, setAuthError] = useState('');

    const onSubmit = async ({ name, email, password }) => {
        setLoading(true);
        setAuthError('');
        try {
            const { user } = await registerWithEmailPass(email, password);
            await updateUserProfile({ displayName: name });
            await sendVerificationEmail(user);
            setUser({ ...user, displayName: name });
            await Swal.fire({
                icon: 'success',
                title: `Welcome, ${name}!`,
                text: 'Verify your email address before placing an order.',
            });
            navigate('/');
        } catch (error) {
            setAuthError(error.code === 'auth/email-already-in-use' ? 'An account already exists for this email.' : error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setAuthError('');
        try {
            const { user } = await signInWithGoogle();
            setUser(user);
            await Swal.fire({ icon: 'success', title: `Welcome${user.displayName ? `, ${user.displayName}` : ''}!`, text: 'Authentication complete.' });
            navigate('/');
        } catch (error) {
            setAuthError(error.code === 'auth/popup-closed-by-user' ? 'The Google sign-in window was closed.' : error.message);
        } finally {
            setLoading(false);
        }
    };

  return (
    <AuthShell
      title="Your next great story starts here."
      subtitle="Create your account to save favorites, track orders, and explore books selected for every kind of reader."
      accentText="BookMart"
    >
    <RegisterForm onSubmit={onSubmit} onGoogleLogin={handleGoogleLogin} loading={loading} authError={authError} />
    </AuthShell>
  );
}
