'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Traveller' | 'Expert' | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!role) {
      setMessage('Bitte wähle eine Rolle aus.');
      return;
    }

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMessage(error.message);
      else router.push('/posts');
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { role },
        },
      });
      if (error) setMessage(error.message);
      else {
        setMessage('Registrierung erfolgreich! Bitte E-Mail bestätigen.');
      }
    }
  };

  return (
    <div className="auth-container">
      <h1 className="auth-title">
        {isLogin ? 'Login' : 'Registrieren'}
      </h1>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setRole('Traveller')}
          className={`auth-role-btn ${role === 'Traveller' ? 'active' : ''}`}
        >
          Traveller
        </button>
        <button
          onClick={() => setRole('Expert')}
          className={`auth-role-btn ${role === 'Expert' ? 'active' : ''}`}
        >
          Local Expert
        </button>
      </div>

      <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input
          type="email"
          placeholder="Email"
          className="auth-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Passwort"
          className="auth-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          className="auth-submit"
        >
          {isLogin ? 'Einloggen' : 'Registrieren'}
        </button>
      </form>

      <p
        className="auth-toggle"
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? 'Noch keinen Account? Hier registrieren' : 'Schon Account? Hier einloggen'}
      </p>

      {message && (
        <p className="auth-message">{message}</p>
      )}
    </div>
  );
}
