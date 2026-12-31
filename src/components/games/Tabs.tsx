import { type ReactElement } from "react";

import "./Tabs.css";

/**
 * Takes a number of tab titles and creates corresponding tabs.
 *
 * @param titles        List of titles where each title is shown on a tab.
 * @param active        The currently active tab (title). The parent owns this state.
 * @param setActive     Called with the title of the tab that was clicked.
 */
export function Tabs({titles, active, setActive}: {titles: string[], active: string, setActive: (tab: string) => void}): ReactElement {
    return (
        <section className="tabs">
            {
                titles.map((title: string) => (
                    <button
                        type="button"
                        key={title}
                        aria-pressed={active === title}
                        className={active === title ? "plain-button tab selected" : "plain-button tab"}
                        onClick={() => setActive(title)}
                    >
                        <span className="tab-label">{title}</span>
                    </button>
                ))
            }
        </section>
    );
}