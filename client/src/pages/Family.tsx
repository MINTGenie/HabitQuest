import { FamilyManagement } from "@/components/FamilyManagement";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Family() {
  const { t } = useLanguage();

  return (
    <div className="pb-20 pt-4">
      <div className="px-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Family
        </h1>
        <p className="text-gray-600">
          Manage your family accounts and profile settings
        </p>
      </div>

      <div className="px-4">
        <FamilyManagement />
      </div>
    </div>
  );
}