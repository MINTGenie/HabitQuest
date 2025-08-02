import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { TaskCard } from "@/components/TaskCard";
import { CelebrationModal } from "@/components/CelebrationModal";
import { Plus, ArrowRight, ShoppingBag, Check, Clock, Star, Trophy } from "lucide-react";
import { useState } from "react";
import { CreateTaskModal } from "@/components/CreateTaskModal";

export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [celebrationData, setCelebrationData] = useState<{
    taskTitle: string;
    points: number;
    newAchievements: any[];
  } | null>(null);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ["/api/user/stats"],
  });

  const { data: tasks = [], refetch: refetchTasks } = useQuery({
    queryKey: ["/api/tasks"],
  });

  const { data: completions = [], refetch: refetchCompletions } = useQuery({
    queryKey: ["/api/task-completions"],
    queryFn: () => fetch(`/api/task-completions?date=${new Date().toISOString().split('T')[0]}`, {
      credentials: "include",
    }).then(res => res.json()),
  });

  const { data: userAchievements = [] } = useQuery({
    queryKey: ["/api/user/achievements"],
  });

  const completedTaskIds = new Set(completions.map((c: any) => c.taskId));
  const pendingTasks = tasks.filter((task: any) => !completedTaskIds.has(task.id));
  const completedTasks = tasks.filter((task: any) => completedTaskIds.has(task.id));

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t("greeting.morning");
    if (hour < 18) return t("greeting.afternoon");
    return t("greeting.evening");
  };

  const progressPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const handleTaskComplete = (taskTitle: string, points: number, newAchievements: any[] = []) => {
    setCelebrationData({ taskTitle, points, newAchievements });
    setCelebrationOpen(true);
    refetchStats();
    refetchTasks();
    refetchCompletions();
  };

  const recentAchievements = userAchievements.slice(0, 3);

  return (
    <div className="pb-20 pt-4">
      {/* User Greeting */}
      <section className="px-4 mb-6">
        <div className="bg-gradient-to-r from-[var(--pastel-pink)] to-[var(--pastel-purple)] rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">
            {getGreeting()}, {user?.firstName || "Friend"}! ☀️
          </h2>
          <p className="text-sm opacity-90 mb-4">
            {stats?.currentStreak > 0 
              ? `You're on a ${stats.currentStreak}-day streak! Keep it up!`
              : "Ready to start building great habits?"
            }
          </p>
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 rounded-lg px-3 py-2">
              <div className="text-xs opacity-80">{t("dashboard.currentStreak")}</div>
              <div className="text-lg font-bold">{stats?.currentStreak || 0} {t("dashboard.days")}</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg px-3 py-2">
              <div className="text-xs opacity-80">{t("dashboard.pointsToday")}</div>
              <div className="text-lg font-bold">{stats?.totalPoints || 0}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Progress */}
      <section className="px-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">{t("dashboard.todaysProgress")}</h3>
              <span className="text-sm font-medium text-[var(--pastel-purple)]">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="mb-4" />
            <div className="grid grid-cols-4 gap-3">
              <div className="text-center">
                <div className="w-12 h-12 bg-[var(--pastel-green)] rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <div className="text-xs text-gray-600">{t("dashboard.completed")}</div>
                <div className="text-sm font-bold text-gray-800">{stats?.completedToday || 0}</div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-[var(--pastel-yellow)] rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div className="text-xs text-gray-600">{t("dashboard.pending")}</div>
                <div className="text-sm font-bold text-gray-800">{stats?.pendingToday || 0}</div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-[var(--pastel-purple)] rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Star className="w-5 h-5 text-white" />
                </div>
                <div className="text-xs text-gray-600">{t("dashboard.points")}</div>
                <div className="text-sm font-bold text-gray-800">{stats?.totalPoints || 0}</div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-[var(--pastel-blue)] rounded-full flex items-center justify-center mb-2 mx-auto">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <div className="text-xs text-gray-600">{t("dashboard.badges")}</div>
                <div className="text-sm font-bold text-gray-800">{userAchievements.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Today's Tasks */}
      <section className="px-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">{t("dashboard.todaysHabits")}</h3>
          <Button size="sm" className="bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white rounded-full w-8 h-8 p-0">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {pendingTasks.length === 0 && completedTasks.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="text-gray-500 mb-2">No habits yet!</div>
              <Button 
                className="bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white"
                onClick={() => setCreateTaskOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                {t("tasks.addNew")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {[...pendingTasks, ...completedTasks].map((task: any) => (
              <TaskCard
                key={task.id}
                task={task}
                isCompleted={completedTaskIds.has(task.id)}
                onComplete={handleTaskComplete}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">{t("dashboard.recentAchievements")}</h3>
            <Button variant="ghost" size="sm" className="text-[var(--pastel-purple)] p-0 h-auto">
              {t("dashboard.viewAll")}
            </Button>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            {recentAchievements.map((userAchievement: any, index: number) => (
              <Card key={userAchievement.id} className="border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-[var(--pastel-yellow)] to-[var(--pastel-green)] rounded-full flex items-center justify-center mx-auto mb-2">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="text-xs font-bold text-gray-800 mb-1">
                    {userAchievement.achievement.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {index === 0 ? t("achievements.earnedToday") : t("achievements.daysAgo").replace("{days}", "2")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="px-4 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">{t("dashboard.quickActions")}</h3>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-auto p-4 flex flex-col items-start bg-white border-gray-200">
            <div className="w-10 h-10 bg-[var(--pastel-blue)] rounded-full flex items-center justify-center mb-3">
              <ArrowRight className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-medium text-gray-800 text-sm mb-1">{t("dashboard.tomorrowTasks")}</h4>
            <p className="text-xs text-gray-500">Preview upcoming habits</p>
          </Button>
          
          <Button variant="outline" className="h-auto p-4 flex flex-col items-start bg-white border-gray-200">
            <div className="w-10 h-10 bg-[var(--pastel-purple)] rounded-full flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-medium text-gray-800 text-sm mb-1">{t("dashboard.rewardsShop")}</h4>
            <p className="text-xs text-gray-500">
              {t("dashboard.spendPoints").replace("{points}", String(stats?.totalPoints || 0))}
            </p>
          </Button>
        </div>
      </section>

      {/* Floating Add Task Button - Show when there are tasks */}
      {tasks.length > 0 && (
        <button
          onClick={() => setCreateTaskOpen(true)}
          className="fixed bottom-24 right-4 w-14 h-14 bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white rounded-full shadow-lg flex items-center justify-center z-30 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      <CelebrationModal
        open={celebrationOpen}
        onOpenChange={setCelebrationOpen}
        data={celebrationData}
      />
      
      <CreateTaskModal 
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
      />
    </div>
  );
}
