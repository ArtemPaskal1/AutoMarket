//@ts-nocheck
import { createContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function checkAuth() {
            try {
                const response = await fetch('/api/auth/me', {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    setUser(null);
                    return;
                }
                const data = await response.json();
                setUser(data.user);
            } catch (error) {
                setUser(null);
                console.error('Auth check failed:', error);
            } finally {
                setIsLoading(false);
            }
        }
        checkAuth();
    }, []);

    function loginUser(userData) {
        setUser(userData);
    }

    async function logoutUser() {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
            if (!response.ok) {
                console.log('Failed logout.');
                return false;
            }
            setUser(null);
            return true;
        } catch (error) {
            console.log('Logout failed', error);
        }
    }

    return <AuthContext.Provider value={{ user, isLoading, loginUser, logoutUser }}>{children}</AuthContext.Provider>;
}

export { AuthContext, AuthProvider };
