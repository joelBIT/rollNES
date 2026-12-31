import { type ReactElement } from "react";
import { NavLink } from "react-router";
import { useFavourites } from "../../hooks/useFavourites";
import type { Game } from "../../types/types";
import { COVER_URL, URL_GAMES_PAGE } from "../../utils";

import "./FavouriteCard.css";

/**
 * A favourite game. A FavouriteCard represents a game in the FavouriteMenu.
 */
export function FavouriteCard({game, close}: {game: Game, close: () => void}): ReactElement {
    const { removeFavouriteById } = useFavourites();

    return (
        <section className="favourite-card">
            <img 
                className="favourite-card__image" 
                src={COVER_URL + game.cover} 
                alt="Game cover" 
            />

            <section className="favourite-card-details">
                <NavLink 
                    to={URL_GAMES_PAGE + "/" + game.id} 
                    className="favourite-card__title" 
                    onClick={() => close()}
                > 
                    {game.title} 
                </NavLink>

                <h2 className="favourite-card__button">
                    <button type="button" className="plain-button" aria-label={`Remove ${game.title}`} onClick={() => removeFavouriteById(game.id)}> Remove </button>
                </h2>
            </section>
        </section>
    );
}