import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

type Theme = "default" | "ocean" | "sunset";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [theme, setThemeState] = useState<Theme>("default");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      setThemeState(user.theme as Theme);
    }
    setIsLoading(false);
  }, [user, isAuthenticated]);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute("data-theme", theme);
    
    // Update CSS custom properties based on theme
    const themes = {
      default: {
        "--pastel-pink": "hsl(351, 100%, 86%)",
        "--pastel-blue": "hsl(200, 54%, 74%)",
        "--pastel-green": "hsl(120, 93%, 79%)",
        "--pastel-yellow": "hsl(54, 77%, 75%)",
        "--pastel-purple": "hsl(302, 59%, 73%)",
      },
      ocean: {
        "--pastel-pink": "hsl(200, 54%, 74%)",
        "--pastel-blue": "hsl(180, 25%, 65%)",
        "--pastel-green": "hsl(174, 62%, 73%)",
        "--pastel-yellow": "hsl(195, 53%, 79%)",
        "--pastel-purple": "hsl(220, 26%, 70%)",
      },
      sunset: {
        "--pastel-pink": "hsl(14, 100%, 78%)",
        "--pastel-blue": "hsl(32, 100%, 78%)",
        "--pastel-green": "hsl(51, 100%, 85%)",
        "--pastel-yellow": "hsl(45, 100%, 70%)",
        "--pastel-purple": "hsl(326, 100%, 82%)",
      },
    };

    const currentTheme = themes[theme];
    Object.entries(currentTheme).forEach(([property, value]) => {
      document.documentElement.style.setProperty(property, value);
    });
  }, [theme]);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    
    if (isAuthenticated) {
      try {
        await apiRequest("PATCH", "/api/user/preferences", { theme: newTheme });
      } catch (error) {
        console.error("Failed to save theme preference:", error);
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
