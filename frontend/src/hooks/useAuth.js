import { useAuth as useAuthContext } from "../context/AuthContext.jsx";

/**
 * Custom hook for using authentication context
 * Provides access to: token, user, login(), logout(), isAuthenticated
 */
export const useAuth = () => {
  return useAuthContext();
};

export default useAuth;
