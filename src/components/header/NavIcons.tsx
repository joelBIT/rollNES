import { useState, type ReactElement } from "react";
import { NavLink, useNavigate } from "react-router";
import { useUser } from "../../hooks/useUser.tsx";
import { useFavourites } from "../../hooks/useFavourites.tsx";
import { URL_DASHBOARD_PAGE, URL_LOGIN_PAGE, URL_REGISTER_PAGE, URL_ROOMS_PAGE } from "../../utils.ts";
import { FavouriteMenu } from "../index.ts";

import "./NavIcons.css";

/**
 * Is the part of the Header navbar that have icons (search, account, favourites).
 */
export function NavIcons({toggleShowDropdown, isDropdownShowing}: {toggleShowDropdown: () => void, isDropdownShowing: boolean}): ReactElement {
    const [ showAccountMenu, setShowAccountMenu ] = useState<boolean>(false);
    const [ showFavourites, setShowFavourites ] = useState<boolean>(false);
    const navigate = useNavigate();
    const { isAuthenticated } = useUser();
    const { favourites } = useFavourites();

    /**
     * Closes all overlays when clicking on a link and being redirected to a new page.
     */
    function closeAllOverlays(): void {
        setShowFavourites(false);
        setShowAccountMenu(false);
        if (isDropdownShowing) {
            toggleShowDropdown();
        }
    }

    return (
        <section id="nav-icons">
            <nav id="icons-navbar">
                <ul id="icons-navbar__list">
                    <li 
                        className={`icons-navbar__list-element ${isDropdownShowing ? "showing-dropdown" : ""}`} 
                        title="Search games" 
                    >
                        <button type="button" className="plain-button" aria-label="Search games" aria-expanded={isDropdownShowing} onClick={() => toggleShowDropdown()}>
                            <span className="material-symbols-outlined" aria-hidden="true"> search </span>
                        </button>
                    </li>

                    {
                        isAuthenticated &&
                            <li
                                className="icons-navbar__list-element"
                                title="Game rooms"
                            >
                                <button type="button" className="plain-button" aria-label="Game rooms" onClick={() => { closeAllOverlays(); navigate(URL_ROOMS_PAGE); }}>
                                    <span className="material-symbols-outlined" aria-hidden="true"> group </span>
                                </button>
                            </li>
                    }

                    {
                        isAuthenticated ?
                            <li
                                className="icons-navbar__list-element"
                                title="Dashboard"
                            >
                                <button type="button" className="plain-button" aria-label="Dashboard" onClick={() => navigate(URL_DASHBOARD_PAGE)}>
                                    <span className="material-symbols-outlined" aria-hidden="true"> dashboard </span>
                                </button>
                            </li>
                            :
                            <li
                                className={`icons-navbar__list-element ${showAccountMenu ? "showing-account" : ""}`}
                                title="Account"
                            >
                                <button type="button" className="plain-button" aria-label="Account" aria-expanded={showAccountMenu} onClick={() => setShowAccountMenu(!showAccountMenu)}>
                                    <span className="material-symbols-outlined" aria-hidden="true"> person </span>
                                </button>
                            </li>
                    }

                    <li 
                        className="icons-navbar__list-element" 
                        title="Favourite games"
                    >
                        <button 
                            type="button" 
                            className="plain-button" 
                            aria-label={favourites.length > 0 ? `Favourite games (${favourites.length})` : "Favourite games"} 
                            aria-expanded={showFavourites} 
                            onClick={() => setShowFavourites(!showFavourites)}
                        >
                            <span className="material-symbols-outlined" aria-hidden="true"> 
                                favorite
                                { 
                                    favourites.length > 0 ? <span className="favourites-indicator"></span> : <></> 
                                }
                            </span>
                        </button>
                    </li>
                </ul>
            </nav>

            <section id="my-account-menu" className={showAccountMenu ? "show-my-account-menu" : "hide-my-account-menu"}>
                <section id="account-actions">
                    <NavLink id="loginLink" className="retro-button" to={URL_LOGIN_PAGE} onClick={closeAllOverlays}>
                        Sign In
                    </NavLink>

                    <NavLink id="registerLink" className="retro-button" to={URL_REGISTER_PAGE} onClick={closeAllOverlays}>
                        Register
                    </NavLink>
                </section>

                <h1 id="my-account-menu__heading"> RollNES account benefits </h1>

                <ul id="my-account-menu__list">
                    <li> Personalized settings and services </li>
                    <li> Store controller configurations </li>
                    <li> Track your reviews </li>
                    <li> Play games with other users </li>
                </ul>
            </section>

            <FavouriteMenu show={showFavourites} close={() => setShowFavourites(false)} closeOverlays={closeAllOverlays} />
        </section>
    )
}