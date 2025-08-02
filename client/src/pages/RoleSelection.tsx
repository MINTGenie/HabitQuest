import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Baby } from "lucide-react";
import { useLocation } from "wouter";

export default function RoleSelection() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<"parent" | "child" | null>(null);
  const queryClient = useQueryClient();

  const updateRoleMutation = useMutation({
    mutationFn: async (role: "parent" | "child") => {
      const response = await fetch("/api/user/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate user query to refetch with new role
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error) => {
      console.error("Failed to update role:", error);
    },
  });

  const handleRoleSelection = (role: "parent" | "child") => {
    setSelectedRole(role);
    updateRoleMutation.mutate(role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFB6C1] via-[#87CEEB] to-[#98FB98] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome!</h1>
          <p className="text-white/90 text-lg">{t("auth.selectRole")}</p>
        </div>

        <div className="space-y-4">
          <Card 
            className={`cursor-pointer transition-all duration-200 border-2 ${
              selectedRole === "parent" 
                ? "border-white bg-white" 
                : "border-white/30 bg-white/90 hover:bg-white"
            }`}
            onClick={() => handleRoleSelection("parent")}
          >
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-[#87CEEB] to-[#98FB98] rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl text-gray-800">
                {t("user.role.parent")}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 text-sm">
                {t("auth.parentDescription")}
              </p>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer transition-all duration-200 border-2 ${
              selectedRole === "child" 
                ? "border-white bg-white" 
                : "border-white/30 bg-white/90 hover:bg-white"
            }`}
            onClick={() => handleRoleSelection("child")}
          >
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-[#FFB6C1] to-[#DDA0DD] rounded-full flex items-center justify-center mx-auto mb-4">
                <Baby className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl text-gray-800">
                {t("user.role.child")}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 text-sm">
                {t("auth.childDescription")}
              </p>
            </CardContent>
          </Card>
        </div>

        {updateRoleMutation.isPending && (
          <div className="text-center mt-6">
            <p className="text-white">Setting up your account...</p>
          </div>
        )}
      </div>
    </div>
  );
}