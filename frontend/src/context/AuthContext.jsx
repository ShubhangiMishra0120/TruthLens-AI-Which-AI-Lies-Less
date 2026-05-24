import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext({
  token: null,
  user: null,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("authToken");
    console.log(`🔓 AuthContext init - Token from localStorage: ${stored ? "✓ Found" : "✗ Not found"}`);
    return stored;
  });

  const [user, setUser] = useState(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("authUser");
    if (!stored) {
      console.log(`👤 AuthContext init - User data: ✗ Not found`);
      return null;
    }
    try {
      const parsed = JSON.parse(stored);
      console.log(`👤 AuthContext init - User data: ✓ Found (${parsed.email})`);
      return parsed;
    } catch {
      console.error(`👤 AuthContext init - Failed to parse user data`);
      return null;
    }
  });

  useEffect(() => {
    if (token) {
      console.log(`💾 Saving token to localStorage`);
      localStorage.setItem("authToken", token);
    } else {
      console.log(`🗑️  Removing token from localStorage`);
      localStorage.removeItem("authToken");
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      console.log(`💾 Saving user to localStorage: ${user.email}`);
      localStorage.setItem("authUser", JSON.stringify(user));
    } else {
      console.log(`🗑️  Removing user from localStorage`);
      localStorage.removeItem("authUser");
    }
  }, [user]);

  const login = (newToken, newUser = null) => {
    console.log(`✅ AuthContext.login() called`);
    console.log(`   Token: ${newToken ? "✓ Received" : "✗ Missing"}`);
    console.log(`   User: ${newUser ? `✓ ${newUser.email}` : "✗ Missing"}`);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    console.log(`🚪 AuthContext.logout() called`);
    setToken(null);
    setUser(null);
  };

  const value = {
    token,
    user,
    login,
    logout,
    isAuthenticated: Boolean(token),
  };

  console.log(`📊 AuthContext state: isAuthenticated=${value.isAuthenticated}, user=${user?.email || "null"}`);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
