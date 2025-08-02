import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Calendar() {
  const { t } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: tasks = [] } = useQuery({
    queryKey: ["/api/tasks"],
  });

  const { data: monthlyCompletions = [] } = useQuery({
    queryKey: ["/api/task-completions", currentDate.getFullYear(), currentDate.getMonth()],
    queryFn: () => fetch(`/api/task-completions`, {
      credentials: "include",
    }).then(res => res.json()),
  });

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getCompletionsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return monthlyCompletions.filter((completion: any) => 
      completion.completedAt === dateStr
    );
  };

  const getCompletionRate = (date: Date) => {
    const completions = getCompletionsForDate(date);
    return tasks.length > 0 ? Math.round((completions.length / tasks.length) * 100) : 0;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const days = getDaysInMonth(currentDate);
  const today = new Date().toDateString();

  return (
    <div className="pb-20 pt-4">
      <div className="px-4">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                {t("nav.calendar")}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth('prev')}
                  className="p-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="font-semibold min-w-[140px] text-center">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth('next')}
                  className="p-2"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {dayNames.map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
              
              {days.map((day, index) => {
                if (!day) {
                  return <div key={index} className="p-2 h-16"></div>;
                }
                
                const isToday = day.toDateString() === today;
                const completionRate = getCompletionRate(day);
                const hasCompletions = completionRate > 0;
                
                return (
                  <div
                    key={day.toISOString()}
                    className={`
                      p-2 h-16 border rounded-lg relative cursor-pointer transition-colors
                      ${isToday 
                        ? 'border-[var(--pastel-purple)] bg-[var(--pastel-purple)]/10' 
                        : 'border-gray-200 hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="text-sm font-medium">
                      {day.getDate()}
                    </div>
                    
                    {hasCompletions && (
                      <div className="absolute bottom-1 left-1 right-1">
                        <div className="flex justify-center">
                          <Badge
                            variant="secondary"
                            className={`
                              text-xs px-1 py-0 h-4
                              ${completionRate === 100 
                                ? 'bg-[var(--pastel-green)] text-white' 
                                : 'bg-[var(--pastel-yellow)] text-white'
                              }
                            `}
                          >
                            {completionRate}%
                          </Badge>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-[var(--pastel-green)] rounded"></div>
                <span>100% Complete</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-[var(--pastel-yellow)] rounded"></div>
                <span>Partial</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-gray-200 rounded"></div>
                <span>No activity</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Summary */}
        <Card className="border-0 shadow-sm mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Monthly Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-[var(--pastel-blue)]/10 rounded-lg">
                <div className="text-2xl font-bold text-[var(--pastel-blue)]">
                  {monthlyCompletions.length}
                </div>
                <div className="text-sm text-gray-600">Tasks Completed</div>
              </div>
              <div className="text-center p-4 bg-[var(--pastel-green)]/10 rounded-lg">
                <div className="text-2xl font-bold text-[var(--pastel-green)]">
                  {Math.round(monthlyCompletions.reduce((sum: number, c: any) => sum + c.pointsEarned, 0))}
                </div>
                <div className="text-sm text-gray-600">Points Earned</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
