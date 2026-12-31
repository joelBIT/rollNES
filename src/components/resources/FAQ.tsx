import { type ReactElement, useId, useState } from "react";
import type { FrequentlyAskedQuestion } from "../../types/types";

import "./FAQ.css";

/**
 * A frequently asked question.
 */
export function FAQ({ faq }: { faq: FrequentlyAskedQuestion }): ReactElement {
    const [isShowing, setIsShowing] = useState<boolean>(false);
    const answerId = useId();
    
    return (
        <section className="faq">
             <section className="faq-card">
                <h2 className="faq-card__question">
                    <button type="button" className="plain-button" aria-expanded={isShowing} aria-controls={answerId} onClick={() => setIsShowing(!isShowing)}> { faq.question } </button>
                </h2> 

                <div className={isShowing ? "faq-open" : "faq-closed"} aria-hidden="true" onClick={() => setIsShowing(!isShowing)} />
            </section>

            <div id={answerId} className={isShowing ? "accordion-panel dropdown" : "accordion-panel"} inert={!isShowing}>
                <article className="accordion__text"> { faq.answer } </article>
            </div>
        </section>
    );
}