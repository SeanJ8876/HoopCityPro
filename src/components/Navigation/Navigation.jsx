import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  BarChart3,
  CalendarDays,
  Users,
  CloudSun,
  Info,
  Search,
  Menu,
  X,
  User,
  UserPlus,
  Radio,
  Tv,
} from "lucide-react";
import "./Navigation.css";

const TABS = [
  { to: "/", label: "Home", Icon: Home, end: true },
  { to: "/standings", label: "Standings", Icon: BarChart3 },
  { to: "/area", label: "Games by Area", Icon: CalendarDays },
  { to: "/teams", label: "Teams", Icon: Users },
  { to: "/weather", label: "Court Weather", Icon: CloudSun },
  { to: "/about", label: "About", Icon: Info },
];

function tabClass({ isActive }) {
  return isActive
    ? "navigation__tab navigation__tab_active"
    : "navigation__tab";
}

export default function Navigation({
  isLoggedIn,
  currentUser,
  onSignIn,
  onSignUp,
  onSignOut,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Go to the Home page and put the cursor in its search box.
  function handleSearchClick() {
    setIsMenuOpen(false);
    navigate("/");
    setTimeout(() => {
      const input = document.getElementById("team-search");
      if (input) {
        input.focus();
      }
    }, 50);
  }

  function handleSavedClick() {
    setIsMenuOpen(false);
    if (isLoggedIn) {
      navigate("/saved");
    } else {
      onSignIn();
    }
  }

  function handleSignOutClick() {
    setIsMenuOpen(false);
    onSignOut();
  }

  // Going live needs an account, so signed-out visitors are asked to sign in first.
  function handleGoLiveClick() {
    if (isLoggedIn) {
      navigate("/live");
    } else {
      onSignIn();
    }
  }

  return (
    <header className="navigation">
      <div className="navigation__top">
        <Link className="navigation__brand" to="/">
          <img
            className="navigation__logo"
            src={`${import.meta.env.BASE_URL}images/HoopCityPro.png`}
            alt=""
          />
          <span className="navigation__wordmark">
            HoopCity<span className="navigation__wordmark-accent">Pro</span>
          </span>
        </Link>
        <button
          className="navigation__icon-button"
          type="button"
          aria-label="Search teams"
          onClick={handleSearchClick}
        >
          <Search size={20} aria-hidden="true" />
        </button>
        <button
          className="navigation__icon-button navigation__icon-button_accent"
          type="button"
          aria-label="Menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
        {isMenuOpen && (
          <div className="navigation__menu">
            <button
              className="navigation__menu-item"
              type="button"
              onClick={handleSavedClick}
            >
              Saved games
            </button>
            {isLoggedIn && (
              <button
                className="navigation__menu-item"
                type="button"
                onClick={handleSignOutClick}
              >
                Sign out
              </button>
            )}
          </div>
        )}
      </div>

      <nav className="navigation__tabs" aria-label="Main">
        {TABS.map(({ to, label, Icon, end }) => (
          <NavLink key={to} className={tabClass} to={to} end={end}>
            <Icon size={22} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="navigation__account">
        {isLoggedIn ? (
          <>
            <span className="navigation__user">
              <User size={18} aria-hidden="true" />
              {currentUser.name}
            </span>
            <button
              className="button button_outline navigation__button"
              type="button"
              onClick={onSignOut}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <button
              className="button button_outline navigation__button"
              type="button"
              onClick={onSignIn}
            >
              <User size={18} aria-hidden="true" />
              Sign In
            </button>
            <button
              className="button button_solid navigation__button"
              type="button"
              onClick={onSignUp}
            >
              <UserPlus size={18} aria-hidden="true" />
              Create Account
            </button>
          </>
        )}
      </div>

      <div className="navigation__live">
        <button
          className="navigation__live-button navigation__live-button_go"
          type="button"
          onClick={handleGoLiveClick}
        >
          <Radio size={18} aria-hidden="true" />
          Go Live
        </button>
        <Link className="navigation__live-button" to="/watch">
          <Tv size={18} aria-hidden="true" />
          Watch Live
        </Link>
      </div>
    </header>
  );
}
