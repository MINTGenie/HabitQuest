import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Trophy } from "lucide-react";

interface CelebrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: {
    taskTitle: string;
    points: number;
    newAchievements: any[];
  } | null;
}

export function CelebrationModal({ open, onOpenChange, data }: CelebrationModalProps) {
  if (!data) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm mx-4 rounded-2xl border-0">
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-gradient-to-r from-[var(--pastel-yellow)] to-[var(--pastel-pink)] rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-white" />
          </div>
          
          <h3 className="text-xl font-bold text-gray-800 mb-2">Awesome Job!</h3>
          
          <p className="text-gray-600 mb-4">
            You earned <span className="font-semibold text-[var(--pastel-purple)]">{data.points} points</span> for completing "{data.taskTitle}"!
          </p>

          {data.newAchievements && data.newAchievements.length > 0 && (
            <div className="mb-4">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">New Achievement{data.newAchievements.length > 1 ? 's' : ''}!</h4>
              <div className="space-y-2">
                {data.newAchievements.map((achievement: any, index: number) => (
                  <Badge 
                    key={index}
                    className="bg-gradient-to-r from-[var(--pastel-green)] to-[var(--pastel-blue)] text-white px-3 py-1"
                  >
                    <Trophy className="w-4 h-4 mr-1" />
                    New Badge Earned!
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          <Button 
            onClick={() => onOpenChange(false)}
            className="bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white px-6 py-3"
          >
            Keep Going! 🎉
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}