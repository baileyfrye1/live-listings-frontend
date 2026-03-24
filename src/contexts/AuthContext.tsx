import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { getCurrentUserFn } from "@/fn/users";
import type { UserType } from "@/schemas/userSchemas";

type AuthContextType = {
  user: UserType | null;
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
};

const AuthGlobalContext = createContext<AuthContextType | null>(null);

const AuthContext = ({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: UserType | null;
}) => {
  const [user, setUser] = useState<UserType | null>(initialUser ?? null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(initialUser !== null);
  const userQuery = useServerFn(getCurrentUserFn);

  const { data, isLoading, error } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => userQuery(),
    staleTime: 1000 * 60 * 60 * 12,
    refetchOnWindowFocus: true,
    refetchOnMount: initialUser ? false : "always",
    retry: false,
  });

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (error || data === null || data === undefined) {
      setUser(null);
      setIsLoggedIn(false);
      return;
    }

    setUser(data);
    setIsLoggedIn(true);
  }, [error, data, isLoading]);

  return (
    <AuthGlobalContext.Provider
      value={{ user, setUser, isLoggedIn, setIsLoggedIn, isLoading }}
    >
      {children}
    </AuthGlobalContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthGlobalContext);

  if (!context) {
    throw new Error();
  }

  return context;
};

export default AuthContext;
