import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Users, UserPlus, Camera, Upload } from "lucide-react";

interface FamilyManagementProps {
  className?: string;
}

export function FamilyManagement({ className }: FamilyManagementProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [profileImageOpen, setProfileImageOpen] = useState(false);
  const [createFamilyOpen, setCreateFamilyOpen] = useState(false);
  const [joinFamilyOpen, setJoinFamilyOpen] = useState(false);
  const [familyData, setFamilyData] = useState({ name: "", familyCode: "" });
  const [childData, setChildData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    customProfileImage: "",
  });

  // Fetch children (if user is parent) or family members (if user is child)
  const { data: children = [] } = useQuery({
    queryKey: ["/api/family/children"],
    enabled: user?.role === "parent",
  });

  const { data: familyMembers = [] } = useQuery({
    queryKey: ["/api/family/members"],
  });

  const createChildMutation = useMutation({
    mutationFn: async (data: typeof childData) => {
      // Send email invitation instead of directly creating child account
      const response = await fetch("/api/family/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family/invitations"] });
      toast({
        title: "Invitation Sent!",
        description: "Email invitation has been sent to the child",
      });
      setAddChildOpen(false);
      setChildData({ firstName: "", lastName: "", email: "", customProfileImage: "" });
    },
    onError: (error) => {
      console.error("Failed to send invitation:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: { customProfileImage: string }) => {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success!",
        description: "Profile picture updated successfully",
      });
      setProfileImageOpen(false);
    },
    onError: (error) => {
      console.error("Failed to update profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile picture. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createFamilyMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      const response = await fetch("/api/family/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Family Created!",
        description: "Your family has been created successfully",
      });
      setCreateFamilyOpen(false);
      setFamilyData({ name: "", familyCode: "" });
    },
    onError: (error) => {
      console.error("Failed to create family:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create family. Please try again.",
        variant: "destructive",
      });
    },
  });

  const joinFamilyMutation = useMutation({
    mutationFn: async (data: { familyCode: string }) => {
      const response = await fetch("/api/family/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Joined Family!",
        description: "You have successfully joined the family",
      });
      setJoinFamilyOpen(false);
      setFamilyData({ name: "", familyCode: "" });
    },
    onError: (error) => {
      console.error("Failed to join family:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to join family. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childData.firstName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter the child's first name",
        variant: "destructive",
      });
      return;
    }
    if (!childData.email.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter the child's email address",
        variant: "destructive",
      });
      return;
    }
    createChildMutation.mutate(childData);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target?.result as string;
        updateProfileMutation.mutate({ customProfileImage: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) return null;

  return (
    <div className={className}>
      {/* Profile Section */}
      <Card className="border-0 shadow-sm mb-6">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Your Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-16 h-16">
                <AvatarImage 
                  src={user.customProfileImage || user.profileImageUrl} 
                  alt={`${user.firstName} ${user.lastName}`}
                />
                <AvatarFallback className="bg-[var(--pastel-pink)] text-white">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <button
                onClick={() => setProfileImageOpen(true)}
                className="absolute -bottom-1 -right-1 w-6 h-6 bg-[var(--pastel-purple)] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[var(--pastel-purple)]/80 transition-colors"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">
                {user.firstName} {user.lastName}
              </h3>
              <p className="text-sm text-gray-500 capitalize">
                {user.role} Account
              </p>
              <p className="text-xs text-gray-400">
                {user.totalPoints} points total
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Family Members Section */}
      {user.role === "parent" && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
                <UserPlus className="w-5 h-5 mr-2" />
                Children ({children.length})
              </CardTitle>
              <Button
                onClick={() => setAddChildOpen(true)}
                className="bg-[var(--pastel-green)] hover:bg-[var(--pastel-green)]/80 text-white"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Invite Child
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {children.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No children added yet</p>
                <Button
                  onClick={() => setAddChildOpen(true)}
                  variant="outline"
                  className="border-[var(--pastel-green)] text-[var(--pastel-green)] hover:bg-[var(--pastel-green)]/10"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Invite your first child
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {children.map((child: any) => (
                  <div key={child.id} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                    <Avatar className="w-12 h-12">
                      <AvatarImage 
                        src={child.customProfileImage || child.profileImageUrl} 
                        alt={`${child.firstName} ${child.lastName}`}
                      />
                      <AvatarFallback className="bg-[var(--pastel-blue)] text-white">
                        {child.firstName?.[0]}{child.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        {child.firstName} {child.lastName}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {child.totalPoints} points
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Family Members for children */}
      {user.role === "child" && familyMembers.length > 1 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Family Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {familyMembers.filter((member: any) => member.id !== user.id).map((member: any) => (
                <div key={member.id} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                  <Avatar className="w-12 h-12">
                    <AvatarImage 
                      src={member.customProfileImage || member.profileImageUrl} 
                      alt={`${member.firstName} ${member.lastName}`}
                    />
                    <AvatarFallback className={`${member.role === 'parent' ? 'bg-[var(--pastel-purple)]' : 'bg-[var(--pastel-blue)]'} text-white`}>
                      {member.firstName?.[0]}{member.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      {member.firstName} {member.lastName}
                    </h4>
                    <p className="text-sm text-gray-500 capitalize">
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Child Modal */}
      <Dialog open={addChildOpen} onOpenChange={setAddChildOpen}>
        <DialogContent className="sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">
              Invite Child to Family
            </DialogTitle>
            <p className="text-sm text-gray-600">
              Send an email invitation to your child to join your family
            </p>
          </DialogHeader>
          <form onSubmit={handleCreateChild} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                First Name *
              </Label>
              <Input
                id="firstName"
                value={childData.firstName}
                onChange={(e) => setChildData(prev => ({ ...prev, firstName: e.target.value }))}
                placeholder="Enter child's first name"
                className="border-2 border-gray-200 focus:border-[var(--pastel-green)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                Last Name
              </Label>
              <Input
                id="lastName"
                value={childData.lastName}
                onChange={(e) => setChildData(prev => ({ ...prev, lastName: e.target.value }))}
                placeholder="Enter child's last name"
                className="border-2 border-gray-200 focus:border-[var(--pastel-green)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                value={childData.email}
                onChange={(e) => setChildData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Enter child's email address"
                className="border-2 border-gray-200 focus:border-[var(--pastel-green)]"
              />
              <p className="text-xs text-gray-500">
                An invitation will be sent to this email address
              </p>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddChildOpen(false)}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createChildMutation.isPending}
                className="flex-1 bg-[var(--pastel-green)] hover:bg-[var(--pastel-green)]/80 text-white"
              >
                {createChildMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Profile Image Upload Modal */}
      <Dialog open={profileImageOpen} onOpenChange={setProfileImageOpen}>
        <DialogContent className="sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">
              Update Profile Picture
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="profile-image-upload"
              />
              <Label 
                htmlFor="profile-image-upload"
                className="cursor-pointer inline-flex items-center justify-center px-4 py-2 bg-[var(--pastel-purple)] hover:bg-[var(--pastel-purple)]/80 text-white rounded-lg transition-colors"
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose Image
              </Label>
              <p className="text-sm text-gray-500 mt-2">
                Upload a custom profile picture
              </p>
            </div>
            <Button
              onClick={() => setProfileImageOpen(false)}
              variant="outline"
              className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}