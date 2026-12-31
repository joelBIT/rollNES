import { createContext } from "react";
import type { AuthenticationRequest, RegisterRequest, RetroUser } from "../types/types";

export interface UserContextProvider {
    user: RetroUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;         // True until the initial session has been checked
    login: (body: AuthenticationRequest) => Promise<void>;
    register: (body: RegisterRequest) => Promise<boolean>;      // true if the user is signed in, false if email confirmation is needed first
    logout: () => Promise<void>;
    updateUser: (first_name: string, last_name: string) => Promise<void>;
}

export const UserContext = createContext<UserContextProvider | undefined>(undefined);
