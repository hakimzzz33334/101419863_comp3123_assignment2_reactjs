
import { createContext, useContext, useState } from 'react';
import http from '../services/http';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return {
        token: localStorage.getItem('peoplehub_token'),
        user: JSON.parse(
          localStorage.getItem('peoplehub_user')
        )
      };
    } catch {
      return { token: null, user: null };
    }
  });

  async function signIn(credentials) {
    const response = await http.post(
      '/user/login',
      credentials
    );

    const { token, user } = response.data.data;

    localStorage.setItem('peoplehub_token', token);
    localStorage.setItem(
      'peoplehub_user',
      JSON.stringify(user)
    );

    setSession({ token, user });
  }

  async function register(details) {
    const response = await http.post(
      '/user/signup',
      details
    );

    return response.data;
  }

  function signOut() {
    localStorage.removeItem('peoplehub_token');
    localStorage.removeItem('peoplehub_user');

    setSession({
      token: null,
      user: null
    });
  }

  return (
    <SessionContext.Provider
      value={{
        user: session.user,
        authenticated: Boolean(session.token),
        signIn,
        register,
        signOut
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
