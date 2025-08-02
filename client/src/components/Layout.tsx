import { useAuth } from "@/hooks/useAuth";
import { MobileHeader } from "./MobileHeader";
import { BottomNavigation } from "./BottomNavigation";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isAuthenticated || isLoading) {
    return children;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <MobileHeader />
      <main>{children}</main>
      <BottomNavigation />
    </div>
  );
}