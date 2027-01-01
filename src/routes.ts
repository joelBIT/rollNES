import { createBrowserRouter } from "react-router";
import { URL_COMPANY_PAGE, URL_CONTACT_PAGE, URL_DASHBOARD_PAGE, URL_GAMES_PAGE, URL_HELP_CENTER_PAGE, URL_HOME, URL_LOGIN_PAGE, URL_NOT_FOUND_PAGE, URL_PRIVACY_PAGE, URL_REGISTER_PAGE, URL_RIGHTS_PAGE, URL_ROOMS_PAGE, URL_TEAM_PAGE, URL_TERMS_PAGE, URL_VISION_PAGE } from "./utils";
import { App } from "./components/App";
import LandingPage from "./pages/LandingPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import GamePage from "./pages/games/GamePage";
import { GameLoader } from "./loaders/GameLoader";
import GamesPage from "./pages/games/GamesPage";
import { LandingLoader } from "./loaders/LandingLoader";
import CompanyPage from "./pages/about/CompanyPage";
import TeamPage from "./pages/about/TeamPage";
import VisionPage from "./pages/about/VisionPage";
import ContactPage from "./pages/about/ContactPage";
import HelpCenterPage from "./pages/resources/HelpCenterPage";
import ManageRightsPage from "./pages/resources/ManageRightsPage";
import TermsPage from "./pages/resources/TermsPage";
import PrivacyPage from "./pages/resources/PrivacyPage";
import { ErrorPage } from "./pages/ErrorPage";
import { LoginLoader } from "./loaders/LoginLoader";
import { RegisterLoader } from "./loaders/RegisterLoader";
import { DashboardLoader } from "./loaders/DashboardLoader";

export const routes = createBrowserRouter([
    {
        path: URL_HOME,
        Component: App,
        ErrorBoundary: ErrorPage,
        children: [
            {
                path: URL_COMPANY_PAGE,
                Component: CompanyPage
            },
            {
                path: URL_CONTACT_PAGE,
                Component: ContactPage
            },
            {
                index: true,
                Component: LandingPage,
                loader: LandingLoader
            },
            {
                path: URL_DASHBOARD_PAGE,
                lazy: async () => {             // loads during navigation, before the new page renders: the old page stays on screen until the chunk arrives.
                    const { default: Component } = await import("./pages/dashboard/DashboardPage");
                    return { Component };
                },
                loader: DashboardLoader
            },
            {
                path: URL_GAMES_PAGE + "/:id",
                Component: GamePage,
                loader: GameLoader,
                ErrorBoundary: ErrorPage
            },
            {
                path: URL_GAMES_PAGE,
                Component: GamesPage
            },
            {
                path: URL_HELP_CENTER_PAGE,
                Component: HelpCenterPage
            },
            {
                path: URL_LOGIN_PAGE,
                Component: LoginPage,
                loader: LoginLoader
            },
            {
                path: URL_RIGHTS_PAGE,
                Component: ManageRightsPage
            },
            {
                path: URL_NOT_FOUND_PAGE,
                Component: NotFoundPage
            },
            {
                path: URL_PRIVACY_PAGE,
                Component: PrivacyPage
            },
            {
                path: URL_REGISTER_PAGE,
                Component: RegisterPage,
                loader: RegisterLoader
            },
            {
                path: URL_ROOMS_PAGE,
                lazy: async () => {
                    const { default: Component } = await import("./pages/rooms/LobbyPage");
                    return { Component };
                },
                loader: DashboardLoader         // Rooms are for signed in users
            },
            {
                path: URL_ROOMS_PAGE + "/:id",
                lazy: async () => {
                    const { default: Component } = await import("./pages/rooms/RoomPage");
                    return { Component };
                },
                loader: DashboardLoader
            },
            {
                path: URL_TEAM_PAGE,
                Component: TeamPage
            },
            {
                path: URL_TERMS_PAGE,
                Component: TermsPage
            },
            {
                path: URL_VISION_PAGE,
                Component: VisionPage
            },
        ]
    },
]);