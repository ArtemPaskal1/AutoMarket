//@ts-nocheck
import { NavLink } from 'react-router-dom';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';

import logo from '../../assets/logo.png';
import './Footer.scss';

const githubUrl = 'https://github.com/ArtemPaskal1';
const linkedInUrl = 'https://www.linkedin.com/in/artem-paskal-a60b86335/';

function Footer() {
    const hasProfiles = Boolean(githubUrl || linkedInUrl);

    return (
        <footer className="footer">
            <div className="footer__inner">
                <div className={hasProfiles ? 'footer__main footer__main--with-profiles' : 'footer__main'}>
                    <div className="footer__brand">
                        <NavLink to="/" className="footer__logo-link" aria-label="AutoMarket Home">
                            <img src={logo} alt="AutoMarket" className="footer__logo" />
                        </NavLink>

                        <p className="footer__description">
                            Your trusted marketplace for cars. Find, compare and discover your next vehicle.
                        </p>
                    </div>

                    <nav className="footer__column" aria-label="Marketplace navigation">
                        <h2 className="footer__heading">Marketplace</h2>

                        <ul className="footer__links">
                            <li className="footer__link-item">
                                <NavLink to="/" className="footer__link">
                                    Home
                                </NavLink>
                            </li>
                            <li className="footer__link-item">
                                <NavLink to="/catalog" className="footer__link">
                                    Catalog
                                </NavLink>
                            </li>
                            <li className="footer__link-item">
                                <NavLink to="/favorites" className="footer__link">
                                    Favorites
                                </NavLink>
                            </li>
                        </ul>
                    </nav>

                    {hasProfiles ? (
                        <nav className="footer__profiles" aria-label="Developer profiles">
                            <h2 className="footer__heading">Find me</h2>

                            <div className="footer__profile-list">
                                {githubUrl ? (
                                    <a
                                        className="footer__profile-link footer__profile-link--github"
                                        href={githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="GitHub"
                                        title="GitHub">
                                        <FaGithub size={19} aria-hidden="true" />
                                    </a>
                                ) : null}

                                {linkedInUrl ? (
                                    <a
                                        className="footer__profile-link footer__profile-link--linkedin"
                                        href={linkedInUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="LinkedIn"
                                        title="LinkedIn">
                                        <FaLinkedinIn size={19} aria-hidden="true" />
                                    </a>
                                ) : null}
                            </div>
                        </nav>
                    ) : null}
                </div>

                <div className="footer__bottom">
                    <p className="footer__copyright">© {new Date().getFullYear()} AutoMarket. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
