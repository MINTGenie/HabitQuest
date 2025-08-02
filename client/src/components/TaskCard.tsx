import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Check, Droplets, Book, Dumbbell, Palette, Users, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface TaskCardProps {
  task: any;
  isCompleted: boolean;
  onComplete: (taskTitle: string, points: number, newAchievements: any[]) => void;
}

export function TaskCard({ task, isCompleted, onComplete }: TaskCardProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const completeMutation = useMutation({
    mutationFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const response = await apiRequest("POST", "/api/task-completions", {
        taskId: task.id,
        completedAt: today,
        pointsEarned: task.points,
      });
      return response.json();
    },
    onSuccess: (data) => {
      onComplete(task.title, task.points, data.newAchievements || []);
      queryClient.invalidateQueries({ queryKey: ["/api/task-completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to complete task",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Deleted",
        description: "Task has been deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete task",
        variant: "destructive",
      });
    },
  });

  const getTaskIcon = (category: string) => {
    switch (category) {
      case 'health':
        return <Droplets className="w-4 h-4 text-white" />;
      case 'learning':
        return <Book className="w-4 h-4 text-white" />;
      case 'fitness':
        return <Dumbbell className="w-4 h-4 text-white" />;
      case 'creativity':
        return <Palette className="w-4 h-4 text-white" />;
      case 'social':
        return <Users className="w-4 h-4 text-white" />;
      default:
        return <Check className="w-4 h-4 text-white" />;
    }
  };

  const getTaskColor = (category: string) => {
    switch (category) {
      case 'health':
        return 'bg-[var(--pastel-blue)]';
      case 'learning':
        return 'bg-[var(--pastel-purple)]';
      case 'fitness':
        return 'bg-[var(--pastel-pink)]';
      case 'creativity':
        return 'bg-[var(--pastel-yellow)]';
      case 'social':
        return 'bg-[var(--pastel-green)]';
      default:
        return 'bg-[var(--pastel-blue)]';
    }
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => !isCompleted && completeMutation.mutate()}
            disabled={isCompleted || completeMutation.isPending}
            variant="ghost"
            size="sm"
            className={`w-6 h-6 p-0 rounded-full border-2 transition-colors ${
              isCompleted
                ? 'bg-[var(--pastel-green)] border-[var(--pastel-green)]'
                : 'border-[var(--pastel-green)] hover:bg-[var(--pastel-green)]/10'
            }`}
          >
            {isCompleted && <Check className="w-4 h-4 text-white" />}
          </Button>
          
          <div className="flex-1">
            <h4 className={`font-medium text-gray-800 ${isCompleted ? 'line-through' : ''}`}>
              {task.title}
            </h4>
            <div className="flex items-center space-x-3 mt-1">
              <Badge variant="secondary" className="text-xs">
                {t(`tasks.category.${task.category}`) || task.category}
              </Badge>
              <span className="text-xs text-[var(--pastel-purple)] font-medium">
                +{task.points} points
              </span>
              {isCompleted && (
                <span className="text-xs text-[var(--pastel-green)] font-medium">
                  ✓ {t("dashboard.completed")}
                </span>
              )}
            </div>
          </div>
          
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getTaskColor(task.category)}`}>
            {getTaskIcon(task.category)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}