import { useRef, useState, type ReactElement } from "react";
import { Link, useNavigate } from "react-router";
import { useUser } from "../../hooks/useUser";
import type { AuthenticationRequest } from "../../types/types";
import { URL_DASHBOARD_PAGE, URL_REGISTER_PAGE } from "../../utils";
import { getErrorMessage, reportError } from "../../errors";

import "./LoginPage.css";

/**
 * Authenticate an existing user/account.
 */
export default function LoginPage(): ReactElement {
    const [message, setMessage] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const navigate = useNavigate();
    const { login } = useUser();
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    /**
     * Send a request to the authentication endpoint to perform a login.
     */
    async function signIn(event: React.FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setMessage('');
        setIsSubmitting(true);
        const request: AuthenticationRequest = {
            email: emailRef.current?.value ?? "",
            password: passwordRef.current?.value ?? ""
        }

        try {
            await login(request);
            navigate(URL_DASHBOARD_PAGE);
        } catch (error) {
            reportError(error);
            setMessage(getErrorMessage(error, "Login failed"));
            passwordRef.current?.select();      // Keep the email, highlight the password so it can be retyped
            passwordRef.current?.focus();
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main id="loginPage">
            <section id="login-section">
                <h1 className="login-section__heading"> WELCOME BACK </h1>
                <p className="login-section__text"> sign in to your existing account for personalized services. </p>

                <form id="login-form" autoComplete="off" onSubmit={signIn}>
                    <input autoComplete="false" name="hidden" type="text" style={{"display": "none"}} />

                    <section className="form-group">
                        <label className="form-control__label" htmlFor="login-form-email"> EMAIL </label>
                        <input 
                            id="login-form-email" 
                            name="login-form-email" 
                            type="email" 
                            placeholder="Email" 
                            autoComplete="off"
                            ref={emailRef}
                            className="form-control" 
                            required
                        />
                    </section>

                    <section className="form-group">
                        <label className="form-control__label" htmlFor="login-form-password"> PASSWORD </label>
                        <input 
                            id="login-form-password" 
                            name="login-form-password" 
                            type="password" 
                            placeholder="Password" 
                            autoComplete="off"
                            ref={passwordRef}
                            className="form-control" 
                            required
                        />
                    </section>

                    <button type="submit" className="nes-button" disabled={isSubmitting}> Sign in </button>
                </form>

                <div className="divider">OR</div>
                <p className="signup">Need an account? <Link to={URL_REGISTER_PAGE}> Create an account</Link></p>
            </section>

            {
                message ? <h2 className="message-failure"> { message } </h2> : <></>
            }
        </main>
    )
}