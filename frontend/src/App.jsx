//@ts-nocheck
import { useContext, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import CarDetailsPage from './pages/CarDetails/CarDetailsPage';
import CatalogPage from './pages/CatalogPage/CatalogPage';
import FavoritesPage from './pages/Favorites/Favorites';
import HomePage from './pages/Home/Home';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import FavoritesProvider from './context/FavoritesProvider';
import Register from './pages/Register/Register';
import Login from './pages/Login/Login';
import ForgotPassword from './pages/ForgotPassword/ForgotPassword';
import ResetPassword from './pages/ResetPassword/ResetPassword';
import SellCarPage from './pages/SellCar/SellCarPage';
import MyListingsPage from './pages/MyListings/MyListingsPage';
import MyProfilePage from './pages/MyProfile/MyProfilePage';
import SettingsPage from './pages/Settings/SettingsPage';
import MessagesPage from './pages/MessagesPage/MessagesPage';
import { AuthContext } from './context/AuthContext.jsx';

function App() {
    const { user, isLoading } = useContext(AuthContext);
    const userId = user?.id;
    const [unread, setUnread] = useState({ count: 0, readAt: 0 });

    useEffect(() => {
        setUnread({ count: 0, readAt: 0 });

        if (isLoading || !userId) {
            return;
        }

        let isCurrentRequest = true;
        let isFetching = false;

        async function fetchUnreadCount() {
            if (isFetching) {
                return;
            }

            isFetching = true;
            const requestStartedAt = Date.now();

            try {
                const response = await fetch('/api/conversations/unread', {
                    credentials: 'include'
                });

                if (!isCurrentRequest) {
                    return;
                }

                if (response.status === 401) {
                    setUnread({ count: 0, readAt: 0 });
                    clearInterval(intervalId);
                    return;
                }

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                if (isCurrentRequest) {
                    setUnread((previous) => {
                        if (previous.readAt >= requestStartedAt) {
                            return previous;
                        }

                        return { ...previous, count: data.totalUnreadCount };
                    });
                }
            } catch {
                // Keep the last count until the next successful response.
            } finally {
                isFetching = false;
            }
        }

        const intervalId = setInterval(fetchUnreadCount, 10_000);
        fetchUnreadCount();

        return () => {
            isCurrentRequest = false;
            clearInterval(intervalId);
        };
    }, [isLoading, userId]);

    return (
        <FavoritesProvider>
            <Header unreadCount={unread.count} />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/listings/:id" element={<CarDetailsPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/sell-car" element={<SellCarPage />} />
                <Route path="/listings" element={<MyListingsPage />} />
                <Route path="/listings/:id/edit" element={<SellCarPage />} />
                <Route path="/profile" element={<MyProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/messages" element={<MessagesPage setUnread={setUnread} />} />
                <Route path="/messages/:id" element={<MessagesPage setUnread={setUnread} />} />
            </Routes>
            <Footer />
        </FavoritesProvider>
    );
}

export default App;
