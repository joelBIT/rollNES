import type { ReactElement } from "react";
import { Star } from "./Star";
import { pluralize } from "../../utils";

import "./Rating.css";

/**
 * Renders a 5 star rating corresponding to the supplied rating. The return value of the getWidth function decides how much each star is filled.
 * If the setRating function is supplied, a star becomes clickable invoking that function with its rating.
 */
export function Rating({rating, setRating}: {rating: number, setRating?: (rating: number) => void}): ReactElement {
    
    /**
     * @returns     the width of the rating, i.e., how much of a star is filled with yellow color.
     */
    function getWidth(index: number): number {
        return index >= rating ? 0 : Math.min(1, rating - index);
    };

    return (
        <section className="rating">
            {
                Array.from({ length: 5 }).map((_, index: number) => (
                    setRating ? 
                        <button 
                            type="button" 
                            className="plain-button clickable-star" 
                            key={index} 
                            aria-label={pluralize(index + 1, "star")} 
                            aria-pressed={rating === index + 1} 
                            onClick={() => setRating(index + 1)}
                        > 
                            <Star width={getWidth(index)} /> 
                        </button>
                        : 
                        <Star key={index} width={getWidth(index)} />
                    ))
            }
        </section>
    );
}