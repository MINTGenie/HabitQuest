import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Heart, BookOpen, Dumbbell, Palette, Users, Star, Target, CheckCircle, Zap, Trophy } from "lucide-react";

interface CreateTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const taskCategories = [
  { id: "health", icon: Heart, color: "pastel-pink" },
  { id: "learning", icon: BookOpen, color: "pastel-blue" },
  { id: "fitness", icon: Dumbbell, color: "pastel-green" },
  { id: "creativity", icon: Palette, color: "pastel-purple" },
  { id: "social", icon: Users, color: "pastel-yellow" },
];

const taskIcons = [
  { id: "star", icon: Star },
  { id: "target", icon: Target },
  { id: "check-circle", icon: CheckCircle },
  { id: "zap", icon: Zap },
  { id: "trophy", icon: Trophy },
  { id: "heart", icon: Heart },
  { id: "book-open", icon: BookOpen },
];

export function CreateTaskModal({ open, onOpenChange }: CreateTaskModalProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    points: 5,
    iconName: "star",
    color: "pastel-blue",
    userId: "", // For parents to assign tasks to children
  });

  // Fetch children if user is a parent
  const { data: children = [] } = useQuery({
    queryKey: ["/api/family/children"],
    enabled: user?.role === "parent",
  });

  const createTaskMutation = useMutation({
    mutationFn: async (taskData: typeof formData) => {
      // If parent is assigning task to child, use the selected child's userId
      // Otherwise, use current user's ID (for self-assigned tasks)
      const finalTaskData = {
        ...taskData,
        userId: (user?.role === "parent" && taskData.userId) ? taskData.userId : undefined,
      };
      
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalTaskData),
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Success!",
        description: "Task created successfully",
      });
      onOpenChange(false);
      setFormData({
        title: "",
        description: "",
        category: "",
        points: 5,
        iconName: "star",
        color: "pastel-blue",
        userId: "",
      });
    },
    onError: (error) => {
      console.error("Failed to create task:", error);
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createTaskMutation.mutate(formData);
  };

  const handleCategorySelect = (categoryId: string) => {
    const category = taskCategories.find(c => c.id === categoryId);
    setFormData(prev => ({
      ...prev,
      category: categoryId,
      color: category?.color || "pastel-blue",
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800">
            {t("tasks.addNew")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium text-gray-700">
              Task Title *
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Brush teeth, Read 20 minutes..."
              className="border-2 border-gray-200 focus:border-[var(--pastel-pink)]"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Add some details about this habit..."
              className="border-2 border-gray-200 focus:border-[var(--pastel-pink)] min-h-[80px]"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Category *
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {taskCategories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategorySelect(category.id)}
                    className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center space-y-1 ${
                      formData.category === category.id
                        ? "border-[var(--pastel-pink)] bg-[var(--pastel-pink)]/10"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <IconComponent className="w-5 h-5 text-gray-600" />
                    <span className="text-xs font-medium text-gray-700">
                      {t(`tasks.category.${category.id}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Points */}
          <div className="space-y-2">
            <Label htmlFor="points" className="text-sm font-medium text-gray-700">
              Points Reward
            </Label>
            <Select 
              value={formData.points.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, points: parseInt(value) }))}
            >
              <SelectTrigger className="border-2 border-gray-200 focus:border-[var(--pastel-pink)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 points</SelectItem>
                <SelectItem value="10">10 points</SelectItem>
                <SelectItem value="15">15 points</SelectItem>
                <SelectItem value="20">20 points</SelectItem>
                <SelectItem value="25">25 points</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Icon Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Icon
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {taskIcons.map((icon) => {
                const IconComponent = icon.icon;
                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, iconName: icon.id }))}
                    className={`p-2 rounded-lg border-2 transition-colors flex items-center justify-center ${
                      formData.iconName === icon.id
                        ? "border-[var(--pastel-pink)] bg-[var(--pastel-pink)]/10"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <IconComponent className="w-4 h-4 text-gray-600" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assign to Child (for parents only) */}
          {user?.role === "parent" && children.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Assign to Child (optional)
              </Label>
              <Select 
                value={formData.userId} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, userId: value }))}
              >
                <SelectTrigger className="border-2 border-gray-200 focus:border-[var(--pastel-pink)]">
                  <SelectValue placeholder="Assign to yourself or a child" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Yourself</SelectItem>
                  {children.map((child: any) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.firstName} {child.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createTaskMutation.isPending}
              className="flex-1 bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white"
            >
              {createTaskMutation.isPending ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}