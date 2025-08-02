import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertTaskSchema, 
  insertTaskCompletionSchema, 
  insertUserRewardSchema, 
  insertChildUserSchema, 
  insertFamilyInvitationSchema,
  insertFamilySchema,
  insertGroupTaskInvitationSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User preferences
  app.patch('/api/user/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { language, theme } = req.body;
      
      const updatedUser = await storage.updateUserPreferences(userId, { language, theme });
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Update user role
  app.patch('/api/user/role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { role } = req.body;
      
      if (!role || !['parent', 'child'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      const updatedUser = await storage.updateUserRole(userId, role);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  // Task routes  
  app.get('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Get user's individual tasks
      let tasks = await storage.getUserTasks(userId);
      
      // If user is in a family, also get family-wide tasks and tasks assigned to them
      if (user?.familyId) {
        const { tasks: taskTable } = await import("@shared/schema");
        const { and, eq } = await import("drizzle-orm");
        const { db } = await import("./db");
        
        // Get family-wide tasks
        const familyTasks = await db
          .select()
          .from(taskTable)
          .where(
            and(
              eq(taskTable.familyId, user.familyId),
              eq(taskTable.taskType, "family"),
              eq(taskTable.isActive, true)
            )
          );
        
        // Get tasks assigned specifically to this user
        const assignedTasks = await db
          .select()
          .from(taskTable)
          .where(
            and(
              eq(taskTable.assignedToUserId, userId),
              eq(taskTable.isActive, true)
            )
          );
        
        tasks = [...tasks, ...familyTasks, ...assignedTasks];
      }
      
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const taskData = insertTaskSchema.parse({ ...req.body, userId });
      
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.patch('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.delete('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTask(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Task completion routes
  app.get('/api/task-completions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;
      
      const completions = await storage.getTaskCompletions(userId, date as string);
      res.json(completions);
    } catch (error) {
      console.error("Error fetching task completions:", error);
      res.status(500).json({ message: "Failed to fetch task completions" });
    }
  });

  app.post('/api/task-completions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const completionData = insertTaskCompletionSchema.parse({ ...req.body, userId });
      
      const completion = await storage.createTaskCompletion(completionData);
      
      // Check for new achievements
      const newAchievements = await storage.checkAndAwardAchievements(userId);
      
      res.json({ completion, newAchievements });
    } catch (error) {
      console.error("Error creating task completion:", error);
      if (error instanceof Error && error.message === "Task already completed today") {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to complete task" });
      }
    }
  });

  // Stats route
  app.get('/api/user/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Achievement routes
  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get('/api/user/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAchievements = await storage.getUserAchievements(userId);
      res.json(userAchievements);
    } catch (error) {
      console.error("Error fetching user achievements:", error);
      res.status(500).json({ message: "Failed to fetch user achievements" });
    }
  });

  // Reward routes
  app.get('/api/rewards', isAuthenticated, async (req: any, res) => {
    try {
      const rewards = await storage.getAllRewards();
      res.json(rewards);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      res.status(500).json({ message: "Failed to fetch rewards" });
    }
  });

  app.get('/api/user/rewards', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userRewards = await storage.getUserRewards(userId);
      res.json(userRewards);
    } catch (error) {
      console.error("Error fetching user rewards:", error);
      res.status(500).json({ message: "Failed to fetch user rewards" });
    }
  });

  app.post('/api/user/rewards', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { rewardId } = req.body;
      
      const userReward = await storage.redeemReward(userId, rewardId);
      res.json(userReward);
    } catch (error) {
      console.error("Error redeeming reward:", error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to redeem reward" });
      }
    }
  });

  // Profile update route
  app.patch('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updatedUser = await storage.updateUserProfile(userId, req.body);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Family management routes
  app.post('/api/family/children', isAuthenticated, async (req: any, res) => {
    try {
      const parentId = req.user.claims.sub;
      const childData = insertChildUserSchema.parse(req.body);
      const child = await storage.createChildUser(parentId, childData);
      res.json(child);
    } catch (error) {
      console.error("Error creating child:", error);
      res.status(500).json({ message: "Failed to create child account" });
    }
  });

  // Family invitation routes
  app.post('/api/family/invitations', isAuthenticated, async (req: any, res) => {
    try {
      const parentId = req.user.claims.sub;
      const parent = await storage.getUser(parentId);
      
      // Create family if parent doesn't have one
      let familyId = parent?.familyId;
      if (!familyId) {
        const family = await storage.createFamily({ 
          name: `${parent?.firstName || 'Family'}'s Family`, 
          adminUserId: parentId 
        });
        familyId = family.id;
      }

      const invitationData = insertFamilyInvitationSchema.parse({
        ...req.body,
        familyId: familyId,
        invitedBy: parentId,
      });
      
      // Check if invitation already exists for this email and family
      const existingInvitation = await storage.getFamilyInvitationByEmail(
        invitationData.email, 
        familyId
      );
      
      if (existingInvitation) {
        return res.status(400).json({ message: "Invitation already sent to this email" });
      }

      const invitation = await storage.createFamilyInvitation(invitationData);
      
      // TODO: Send invitation email using SendGrid
      console.log(`Invitation created for ${invitation.email} to join family ${invitation.familyId}`);
      
      res.json(invitation);
    } catch (error) {
      console.error("Error creating family invitation:", error);
      res.status(500).json({ message: "Failed to create family invitation" });
    }
  });

  app.get('/api/family/invitations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.familyId) {
        return res.json([]);
      }
      
      const invitations = await storage.getFamilyInvitations(user.familyId);
      res.json(invitations);
    } catch (error) {
      console.error("Error fetching family invitations:", error);
      res.status(500).json({ message: "Failed to fetch family invitations" });
    }
  });

  // Family creation and joining routes
  app.post('/api/family/create', isAuthenticated, async (req: any, res) => {
    try {
      const adminUserId = req.user.claims.sub;
      const { name } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: "Family name is required" });
      }
      
      const familyData = { name, adminUserId };
      const family = await storage.createFamily(familyData);
      res.json(family);
    } catch (error) {
      console.error("Error creating family:", error);
      res.status(500).json({ message: "Failed to create family" });
    }
  });

  app.post('/api/family/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { familyCode } = req.body;
      
      if (!familyCode) {
        return res.status(400).json({ message: "Family code is required" });
      }
      
      const family = await storage.getFamilyByCode(familyCode);
      if (!family) {
        return res.status(404).json({ message: "Family not found" });
      }
      
      const updatedUser = await storage.joinFamily(userId, familyCode);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error joining family:", error);
      res.status(500).json({ message: "Failed to join family" });
    }
  });

  // Task deletion route
  app.delete('/api/tasks/:taskId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { taskId } = req.params;
      
      // Verify user owns the task or is a parent in the family
      const user = await storage.getUser(userId);
      if (user?.role !== "parent") {
        return res.status(403).json({ message: "Only parents can delete tasks" });
      }
      
      await storage.deleteTask(taskId);
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  app.get('/api/family/children', isAuthenticated, async (req: any, res) => {
    try {
      const parentId = req.user.claims.sub;
      const children = await storage.getChildren(parentId);
      res.json(children);
    } catch (error) {
      console.error("Error fetching children:", error);
      res.status(500).json({ message: "Failed to fetch children" });
    }
  });

  app.get('/api/family/members', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user?.familyId) {
        return res.json([]);
      }
      const members = await storage.getFamilyMembers(user.familyId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ message: "Failed to fetch family members" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
