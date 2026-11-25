//@ts-nocheck
import { useState, useContext } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CarFront, ShieldCheck, CheckCircle2 } from 'lucide-react';

import './Login.scss';

function Login() {
    const navigate = useNavigate();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const { loginUser } = useContext(AuthContext);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!formData.email.trim()) {
            setError('Please enter email.');
            return;
        }

        if (!emailRegex.test(formData.email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        if (!formData.password) {
            setError('Please enter your password.');
            return;
        }

        const payload = {
            email: formData.email.trim(),
            password: formData.password,
            rememberMe
        };

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || 'Login failed.');
                return;
            }

            loginUser(data.user);
            navigate('/', { replace: true });
        } catch (error) {
            console.error('Login error:', error);
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="login">
            <div className="login__inner">
                <aside className="login__visual">
                    <div className="login__visual-content">
                        <span className="login__eyebrow">YOUR NEXT JOURNEY STARTS HERE</span>

                        <h2 className="login__visual-title">
                            Find your next car.
                            <br />
                            Drive your future.
                        </h2>

                        <p className="login__visual-description">
                            Explore thousands of vehicles, save your favorites, and connect with trusted sellers in one
                            place.
                        </p>

                        <div className="login__benefits">
                            <div className="login__benefit">
                                <span className="login__benefit-icon">
                                    <CarFront size={20} aria-hidden="true" />
                                </span>
                                <span className="login__benefit-text">Explore thousands of vehicles</span>
                            </div>

                            <div className="login__benefit">
                                <span className="login__benefit-icon">
                                    <ShieldCheck size={20} aria-hidden="true" />
                                </span>
                                <span className="login__benefit-text">Connect with trusted sellers</span>
                            </div>

                            <div className="login__benefit">
                                <span className="login__benefit-icon">
                                    <CheckCircle2 size={20} aria-hidden="true" />
                                </span>
                                <span className="login__benefit-text">Buy and sell with confidence</span>
                            </div>
                        </div>
                    </div>
                </aside>

                <section className="login__content">
                    <div className="login__header">
                        <span className="login__welcome">WELCOME BACK</span>

                        <h1 className="login__title">Sign in to your account</h1>

                        <p className="login__subtitle">Enter your details to continue your journey.</p>
                    </div>

                    <form className="login__form" onSubmit={handleSubmit} noValidate>
                        <div className="login__field">
                            <label className="login__label" htmlFor="login-email">
                                Email address
                            </label>

                            <input
                                className="login__input"
                                id="login-email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email address"
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="login__field">
                            <label className="login__label" htmlFor="login-password">
                                Password
                            </label>

                            <div className="login__input-wrapper">
                                <input
                                    className="login__input"
                                    id="login-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    className={`login__password-toggle ${
                                        showPassword ? 'login__password-toggle--active' : ''
                                    }`}
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    aria-pressed={showPassword}>
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="login__options">
                            <label className="login__remember">
                                <input
                                    className="login__remember-checkbox"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={() => {
                                        setRememberMe(!rememberMe);
                                    }}
                                />

                                <span className="login__remember-text">Remember me</span>
                            </label>

                            <NavLink to="/forgot-password" className="login__forgot-link">
                                Forgot password?
                            </NavLink>
                        </div>

                        {error && (
                            <div className="login__error" role="alert">
                                <span className="login__error-icon">!</span>

                                <span className="login__error-text">{error}</span>
                            </div>
                        )}

                        <button
                            className={`login__submit ${isSubmitting ? 'login__submit--loading' : ''}`}
                            type="submit"
                            disabled={isSubmitting}>
                            <span className="login__submit-text">{isSubmitting ? 'Signing in...' : 'Sign in'}</span>

                            {!isSubmitting && <span className="login__submit-arrow">→</span>}
                        </button>
                    </form>

                    <div className="login__footer">
                        <p className="login__footer-text">Don't have an account?</p>

                        <NavLink to="/register" className="login__register-link">
                            Create an account
                        </NavLink>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default Login;
