import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Gift, Star, Check, Clock, ShoppingBag } from "lucide-react";

export default function Rewards() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rewards = [] } = useQuery({
    queryKey: ["/api/rewards"],
  });

  const { data: userRewards = [] } = useQuery({
    queryKey: ["/api/user/rewards"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/user/stats"],
  });

  const redeemMutation = useMutation({
    mutationFn: async (rewardId: string) => {
      await apiRequest("POST", "/api/user/rewards", { rewardId });
    },
    onSuccess: () => {
      toast({
        title: "Reward Redeemed!",
        description: "Your reward request has been submitted for approval.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/rewards"] });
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
        description: error instanceof Error ? error.message : "Failed to redeem reward",
        variant: "destructive",
      });
    },
  });

  const handleRedeem = (rewardId: string, cost: number) => {
    if (!stats || stats.totalPoints < cost) {
      toast({
        title: "Insufficient Points",
        description: `You need ${cost} points but only have ${stats?.totalPoints || 0}.`,
        variant: "destructive",
      });
      return;
    }
    redeemMutation.mutate(rewardId);
  };

  const getRewardIcon = (iconName: string) => {
    switch (iconName) {
      case 'gift':
        return <Gift className="w-5 h-5 text-white" />;
      case 'star':
        return <Star className="w-5 h-5 text-white" />;
      default:
        return <Gift className="w-5 h-5 text-white" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-[var(--pastel-yellow)]';
      case 'approved':
        return 'bg-[var(--pastel-blue)]';
      case 'completed':
        return 'bg-[var(--pastel-green)]';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'approved':
      case 'completed':
        return <Check className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="pb-20 pt-4">
      <div className="px-4">
        {/* Points Balance */}
        <Card className="border-0 shadow-sm mb-6 bg-gradient-to-r from-[var(--pastel-purple)] to-[var(--pastel-pink)] text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Your Points</h2>
                <div className="text-4xl font-bold">{stats?.totalPoints || 0}</div>
              </div>
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="available" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="available">Available Rewards</TabsTrigger>
            <TabsTrigger value="redeemed">My Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="space-y-4">
            {rewards.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6 text-center">
                  <div className="text-gray-500 mb-2">No rewards available yet!</div>
                  <p className="text-sm text-gray-400">Check back later for exciting rewards.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {rewards.map((reward: any) => (
                  <Card key={reward.id} className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 bg-[var(--pastel-blue)] rounded-full flex items-center justify-center`}>
                          {getRewardIcon(reward.iconName)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">{reward.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{reward.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="bg-[var(--pastel-purple)] text-white">
                              {reward.category}
                            </Badge>
                            <Badge variant="outline" className="border-[var(--pastel-green)] text-[var(--pastel-green)]">
                              {reward.cost} points
                            </Badge>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleRedeem(reward.id, reward.cost)}
                          disabled={!stats || stats.totalPoints < reward.cost || redeemMutation.isPending}
                          className="bg-[var(--pastel-pink)] hover:bg-[var(--pastel-pink)]/80 text-white"
                        >
                          {redeemMutation.isPending ? "Redeeming..." : "Redeem"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="redeemed" className="space-y-4">
            {userRewards.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6 text-center">
                  <div className="text-gray-500 mb-2">No rewards redeemed yet!</div>
                  <p className="text-sm text-gray-400">Start completing tasks to earn points and redeem rewards.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {userRewards.map((userReward: any) => (
                  <Card key={userReward.id} className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 bg-[var(--pastel-blue)] rounded-full flex items-center justify-center`}>
                          {getRewardIcon(userReward.reward.iconName)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">{userReward.reward.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{userReward.reward.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge 
                              className={`${getStatusColor(userReward.status)} text-white flex items-center gap-1`}
                            >
                              {getStatusIcon(userReward.status)}
                              {userReward.status.charAt(0).toUpperCase() + userReward.status.slice(1)}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              Redeemed {new Date(userReward.redeemedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
