import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Star, Palette } from "lucide-react";

export function MobileHeader() {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { setTheme, theme } = useTheme();

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "de" : "en");
  };

  const toggleTheme = () => {
    const themes = ["default", "ocean", "sunset"] as const;
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <header className="bg-white shadow-sm border-b-2 border-[var(--pastel-pink)] sticky top-0 z-50">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-[var(--pastel-pink)] to-[var(--pastel-purple)] rounded-full flex items-center justify-center">
            <Star className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Habit Buddy</h1>
            <span className="text-xs text-[var(--pastel-purple)] font-medium">
              {t(`user.role.${user?.role || 'child'}`)}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {/* Language Switcher */}
          <Button
            onClick={toggleLanguage}
            size="sm"
            className="w-8 h-8 bg-[var(--pastel-blue)] hover:bg-[var(--pastel-blue)]/80 text-white rounded-full p-0"
          >
            <span className="text-xs font-bold">{language.toUpperCase()}</span>
          </Button>
          
          {/* Theme Switcher */}
          <Button
            onClick={toggleTheme}
            size="sm"
            className="w-8 h-8 bg-[var(--pastel-green)] hover:bg-[var(--pastel-green)]/80 text-white rounded-full p-0"
          >
            <Palette className="w-4 h-4" />
          </Button>
          
          {/* Profile */}
          <img 
            src={user?.profileImageUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100"} 
            alt="User Profile" 
            className="w-8 h-8 rounded-full object-cover border-2 border-[var(--pastel-pink)]"
          />
        </div>
      </div>
    </header>
  );
}