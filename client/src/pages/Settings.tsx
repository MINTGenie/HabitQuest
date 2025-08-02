import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { Settings as SettingsIcon, Globe, Palette, User, LogOut } from "lucide-react";

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="pb-20 pt-4">
      <div className="px-4">
        <div className="flex items-center gap-2 mb-6">
          <SettingsIcon className="w-6 h-6" />
          <h1 className="text-2xl font-bold">{t("settings.title")}</h1>
        </div>

        {/* Account Section */}
        <Card className="border-0 shadow-sm mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {t("settings.account")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <img 
                src={user?.profileImageUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100"} 
                alt="Profile" 
                className="w-16 h-16 rounded-full object-cover border-2 border-[var(--pastel-pink)]" 
              />
              <div>
                <h3 className="font-medium text-lg">
                  {user?.firstName} {user?.lastName}
                </h3>
                <p className="text-sm text-gray-600">{user?.email}</p>
                <p className="text-sm text-[var(--pastel-purple)] font-medium">
                  {t(`user.role.${user?.role || 'child'}`)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card className="border-0 shadow-sm mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              {t("settings.language")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={language} onValueChange={(value: "en" | "de") => setLanguage(value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Theme Settings */}
        <Card className="border-0 shadow-sm mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              {t("settings.theme")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={theme} onValueChange={(value: "default" | "ocean" | "sunset") => setTheme(value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">{t("settings.themes.default")}</SelectItem>
                <SelectItem value="ocean">{t("settings.themes.ocean")}</SelectItem>
                <SelectItem value="sunset">{t("settings.themes.sunset")}</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Theme Preview */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="text-center">
                <div className="w-full h-12 rounded-lg bg-gradient-to-r from-[#FFB6C1] to-[#87CEEB] mb-2"></div>
                <span className="text-xs text-gray-600">{t("settings.themes.default")}</span>
              </div>
              <div className="text-center">
                <div className="w-full h-12 rounded-lg bg-gradient-to-r from-[#87CEEB] to-[#20B2AA] mb-2"></div>
                <span className="text-xs text-gray-600">{t("settings.themes.ocean")}</span>
              </div>
              <div className="text-center">
                <div className="w-full h-12 rounded-lg bg-gradient-to-r from-[#FF7F50] to-[#FFD700] mb-2"></div>
                <span className="text-xs text-gray-600">{t("settings.themes.sunset")}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logout */}
        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-6">
            <Button 
              onClick={handleLogout}
              variant="outline"
              className="w-full border-red-200 text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {t("auth.logout")}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
