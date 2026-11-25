//@ts-nocheck
import { NavLink, useNavigate } from 'react-router-dom';
import { useState, useContext, useRef, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext.jsx';
import {
    LayoutGrid,
    Heart,
    UserRound,
    Plus,
    LogIn,
    UserPlus,
    CarFront,
    Settings,
    LogOut,
    MessageCircle
} from 'lucide-react';

import logo from '../../assets/logo.png';
import './Header.scss';

function Header({ unreadCount }) {
    const navigate = useNavigate();
    const accountRef = useRef(null);

    const { user, isLoading, logoutUser } = useContext(AuthContext);
    const [isAccountOpen, setIsAccountOpen] = useState(false);

    async function handleLogout() {
        const success = await logoutUser();

        if (success) {
            setIsAccountOpen(false);
        }
    }

    function handleSellCar() {
        navigate(user ? '/sell-car' : '/login');
    }

    function handleListings() {
        navigate(user ? '/listings' : '/login');
    }

    function handleMyProfile() {
        navigate(user ? '/profile' : '/login');
    }

    function handleSettings() {
        navigate(user ? '/settings' : '/login');
    }

    useEffect(() => {
        function handleOutsideClick(event) {
            if (accountRef.current && !accountRef.current.contains(event.target)) {
                setIsAccountOpen(false);
            }
        }

        function handleEscapeButton(event) {
            if (event.key === 'Escape') {
                setIsAccountOpen(false);
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick);
        document.addEventListener('keydown', handleEscapeButton);

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscapeButton);
        };
    }, []);

    return (
        <header className="header">
            <div className="header__inner">
                <NavLink to="/" className="header__logo">
                    <img className="header__logo-image" src={logo} alt="AutoMarket" />
                </NavLink>

                <nav className="header__nav" aria-label="Main navigation">
                    <NavLink to="/catalog" className="header__browse">
                        <LayoutGrid className="header__browse-icon" size={19} />
                        <span className="header__browse-text">Browse</span>
                    </NavLink>

                    <NavLink to="/favorites" className="header__icon-link" aria-label="Favorites" title="Favorites">
                        <Heart size={22} />
                    </NavLink>

                    <NavLink to="/messages" className="header__icon-link" aria-label="Messages" title="Messages">
                        <MessageCircle size={22} />
                        {unreadCount > 0 ? <span className="header__unread-count">{unreadCount}</span> : null}
                    </NavLink>

                    <div className="header__account" ref={accountRef}>
                        <button
                            className="header__account-trigger"
                            type="button"
                            aria-label="Account"
                            aria-expanded={isAccountOpen}
                            aria-controls="header-account-dropdown"
                            onClick={() => setIsAccountOpen(!isAccountOpen)}>
                            <UserRound size={22} />
                        </button>

                        {isAccountOpen && (
                            <div className="header__dropdown" id="header-account-dropdown">
                                {isLoading ? (
                                    <p className="header__dropdown-status">Loading...</p>
                                ) : user ? (
                                    <>
                                        <div className="header__dropdown-header">
                                            <span className="header__dropdown-title">My Account</span>

                                            <span className="header__dropdown-email">{user.email}</span>
                                        </div>

                                        <div className="header__dropdown-content">
                                            <button
                                                className="header__dropdown-link"
                                                type="button"
                                                onClick={handleMyProfile}>
                                                <UserRound size={18} />
                                                <span>My Profile</span>
                                            </button>

                                            <button
                                                className="header__dropdown-link"
                                                type="button"
                                                onClick={() => handleListings()}>
                                                <CarFront size={18} />
                                                <span>My Listings</span>
                                            </button>

                                            <button
                                                className="header__dropdown-link"
                                                type="button"
                                                onClick={handleSettings}>
                                                <Settings size={18} />
                                                <span>Settings</span>
                                            </button>
                                        </div>

                                        <div className="header__dropdown-footer">
                                            <button className="header__logout" type="button" onClick={handleLogout}>
                                                <LogOut size={18} />
                                                <span>Log out</span>
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="header__dropdown-content">
                                        <NavLink
                                            to="/login"
                                            className="header__dropdown-link"
                                            onClick={() => setIsAccountOpen(false)}>
                                            <LogIn size={18} />
                                            <span>Sign in</span>
                                        </NavLink>

                                        <NavLink
                                            to="/register"
                                            className="header__dropdown-link"
                                            onClick={() => setIsAccountOpen(false)}>
                                            <UserPlus size={18} />
                                            <span>Create account</span>
                                        </NavLink>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <button className="header__sell" type="button" onClick={handleSellCar} disabled={isLoading}>
                        <Plus className="header__sell-icon" size={20} />
                        <span className="header__sell-text">Sell a Car</span>
                    </button>
                </nav>
            </div>
        </header>
    );
}

export default Header;
