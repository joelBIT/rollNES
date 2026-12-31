import type { ReactElement } from "react";
import type { AppliedFilter } from "../../types/types";
import { useGames } from "../../hooks/useGames";

import "./AppliedGameFilter.css";

/**
 * Is shown in GamesPage for each selected filter.
 */
export function AppliedGameFilter({filter}: {filter: AppliedFilter}): ReactElement {
    const { removeFilter } = useGames();

    return (
        <button type="button" className="plain-button appliedFilter" title="Remove Filter" onClick={() => removeFilter(filter.type, filter.value)}>
            <span className="appliedFilter__text">
                {filter.type.charAt(0).toUpperCase() + filter.type.slice(1, filter.type.length)}: {filter.value}
            </span>

            <span className="appliedFilter__cross" aria-hidden="true"> &#x274c; </span>
        </button>
    )
}