import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Home, Calendar, Gift, Settings, Users } from "lucide-react";

export function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { path: "/", icon: Home, label: t("nav.dashboard") },
    { path: "/calendar", icon: Calendar, label: t("nav.calendar") },
    { path: "/rewards", icon: Gift, label: t("nav.rewards") },
    { path: "/family", icon: Users, label: t("nav.family") },
    { path: "/settings", icon: Settings, label: t("nav.settings") },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[var(--pastel-pink)] z-40">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          return (
            <Button
              key={path}
              variant="ghost"
              onClick={() => setLocation(path)}
              className={`flex flex-col items-center py-2 px-4 h-auto transition-colors ${
                isActive 
                  ? "text-[var(--pastel-pink)]" 
                  : "text-gray-400 hover:text-[var(--pastel-pink)]"
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">{label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}