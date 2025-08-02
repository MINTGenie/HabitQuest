import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { Star, Gift, Calendar, Trophy } from "lucide-react";

export default function Landing() {
  const { t } = useLanguage();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFB6C1] via-[#87CEEB] to-[#98FB98]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
              <Star className="w-8 h-8 text-[#FFB6C1]" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            Habit Buddy
          </h1>
          <p className="text-white/90 text-lg max-w-md mx-auto mb-8">
            {t("auth.subtitle")}
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-white text-[#FFB6C1] hover:bg-gray-50 shadow-lg"
          >
            {t("auth.login")}
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
          <Card className="bg-white/90 border-0 shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-[#87CEEB] rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Track Daily</h3>
              <p className="text-sm text-gray-600">Monitor your habits every day</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 border-0 shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-[#98FB98] rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Earn Points</h3>
              <p className="text-sm text-gray-600">Get rewarded for consistency</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 border-0 shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-[#DDA0DD] rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Win Badges</h3>
              <p className="text-sm text-gray-600">Unlock achievements</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 border-0 shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-[#F0E68C] rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Get Rewards</h3>
              <p className="text-sm text-gray-600">Redeem cool prizes</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
