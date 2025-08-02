import {
  users,
  tasks,
  taskCompletions,
  achievements,
  userAchievements,
  rewards,
  userRewards,
  familyInvitations,
  groupTaskInvitations,
  families,
  type User,
  type UpsertUser,
  type Task,
  type TaskCompletion,
  type Achievement,
  type UserAchievement,
  type Reward,
  type UserReward,
  type FamilyInvitation,
  type GroupTaskInvitation,
  type Family,
  type InsertTask,
  type InsertTaskCompletion,
  type InsertUserReward,
  type InsertChildUser,
  type InsertFamilyInvitation,
  type InsertGroupTaskInvitation,
  type InsertFamily,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, gte } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Task operations
  getUserTasks(userId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  
  // Task completion operations
  getTaskCompletions(userId: string, date?: string): Promise<(TaskCompletion & { task: Task })[]>;
  createTaskCompletion(completion: InsertTaskCompletion): Promise<TaskCompletion>;
  getStreakCount(userId: string): Promise<number>;
  getUserStats(userId: string): Promise<{
    totalPoints: number;
    completedToday: number;
    pendingToday: number;
    currentStreak: number;
  }>;
  
  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  checkAndAwardAchievements(userId: string): Promise<UserAchievement[]>;
  
  // Reward operations
  getAllRewards(): Promise<Reward[]>;
  getUserRewards(userId: string): Promise<(UserReward & { reward: Reward })[]>;
  redeemReward(userId: string, rewardId: string): Promise<UserReward>;
  
  // User preferences
  updateUserPreferences(userId: string, preferences: { language?: string; theme?: string }): Promise<User>;
  updateUserRole(userId: string, role: string): Promise<User>;
  
  // Family operations
  createChildUser(parentId: string, childData: InsertChildUser): Promise<User>;
  getChildren(parentId: string): Promise<User[]>;
  getFamilyMembers(familyId: string): Promise<User[]>;
  updateUserProfile(userId: string, updates: Partial<User>): Promise<User>;
  
  // Family invitations
  createFamilyInvitation(invitationData: InsertFamilyInvitation): Promise<FamilyInvitation>;
  getFamilyInvitations(familyId: string): Promise<FamilyInvitation[]>;
  acceptFamilyInvitation(invitationId: string, userId: string): Promise<User>;
  getFamilyInvitationByEmail(email: string, familyId: string): Promise<FamilyInvitation | undefined>;
  
  // Family management
  createFamily(familyData: InsertFamily): Promise<Family>;
  joinFamily(userId: string, familyId: string): Promise<User>;
  getFamilyByCode(familyCode: string): Promise<Family | undefined>;
  
  // Group task invitations
  createGroupTaskInvitation(invitationData: InsertGroupTaskInvitation): Promise<GroupTaskInvitation>;
  getGroupTaskInvitations(taskId: string): Promise<GroupTaskInvitation[]>;
  approveGroupTaskInvitation(invitationId: string): Promise<GroupTaskInvitation>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Task operations
  async getUserTasks(userId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.isActive, true)));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    await db.update(tasks).set({ isActive: false }).where(eq(tasks.id, id));
  }

  // Task completion operations
  async getTaskCompletions(userId: string, date?: string): Promise<(TaskCompletion & { task: Task })[]> {
    let whereCondition = eq(taskCompletions.userId, userId);
    
    if (date) {
      whereCondition = and(eq(taskCompletions.userId, userId), eq(taskCompletions.completedAt, date));
    }

    return await db
      .select({
        id: taskCompletions.id,
        taskId: taskCompletions.taskId,
        userId: taskCompletions.userId,
        completedAt: taskCompletions.completedAt,
        pointsEarned: taskCompletions.pointsEarned,
        createdAt: taskCompletions.createdAt,
        task: tasks,
      })
      .from(taskCompletions)
      .innerJoin(tasks, eq(taskCompletions.taskId, tasks.id))
      .where(whereCondition)
      .orderBy(desc(taskCompletions.createdAt));
  }

  async createTaskCompletion(completion: InsertTaskCompletion): Promise<TaskCompletion> {
    // Check if already completed today
    const existing = await db
      .select()
      .from(taskCompletions)
      .where(
        and(
          eq(taskCompletions.taskId, completion.taskId),
          eq(taskCompletions.userId, completion.userId),
          eq(taskCompletions.completedAt, completion.completedAt)
        )
      );

    if (existing.length > 0) {
      throw new Error("Task already completed today");
    }

    const [newCompletion] = await db.insert(taskCompletions).values(completion).returning();
    
    // Update user total points
    await db
      .update(users)
      .set({
        totalPoints: sql`${users.totalPoints} + ${completion.pointsEarned}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, completion.userId));

    return newCompletion;
  }

  async getStreakCount(userId: string): Promise<number> {
    const completions = await db
      .select({ completedAt: taskCompletions.completedAt })
      .from(taskCompletions)
      .where(eq(taskCompletions.userId, userId))
      .orderBy(desc(taskCompletions.completedAt));

    if (completions.length === 0) return 0;

    const today = new Date().toISOString().split('T')[0];
    const dates = Array.from(new Set(completions.map(c => c.completedAt))).sort().reverse();
    
    let streak = 0;
    let currentDate = new Date(today);
    
    for (const date of dates) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (date === dateStr) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  }

  async getUserStats(userId: string): Promise<{
    totalPoints: number;
    completedToday: number;
    pendingToday: number;
    currentStreak: number;
  }> {
    const user = await this.getUser(userId);
    const today = new Date().toISOString().split('T')[0];
    
    const [completedToday, userTasks, currentStreak] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)` })
        .from(taskCompletions)
        .where(
          and(
            eq(taskCompletions.userId, userId),
            eq(taskCompletions.completedAt, today)
          )
        ),
      this.getUserTasks(userId),
      this.getStreakCount(userId),
    ]);

    return {
      totalPoints: user?.totalPoints || 0,
      completedToday: Number(completedToday[0]?.count || 0),
      pendingToday: userTasks.length - Number(completedToday[0]?.count || 0),
      currentStreak,
    };
  }

  // Achievement operations
  async getAllAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    return await db
      .select({
        id: userAchievements.id,
        userId: userAchievements.userId,
        achievementId: userAchievements.achievementId,
        earnedAt: userAchievements.earnedAt,
        achievement: achievements,
      })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.earnedAt));
  }

  async checkAndAwardAchievements(userId: string): Promise<UserAchievement[]> {
    const [allAchievements, userAchievements, streak, stats] = await Promise.all([
      this.getAllAchievements(),
      this.getUserAchievements(userId),
      this.getStreakCount(userId),
      this.getUserStats(userId),
    ]);

    const earnedAchievementIds = new Set(userAchievements.map(ua => ua.achievementId));
    const newAchievements: UserAchievement[] = [];

    for (const achievement of allAchievements) {
      if (earnedAchievementIds.has(achievement.id)) continue;

      let shouldAward = false;

      // Check different achievement criteria
      switch (achievement.category) {
        case 'streak':
          shouldAward = streak >= achievement.requirement;
          break;
        case 'points':
          shouldAward = stats.totalPoints >= achievement.requirement;
          break;
        case 'completion':
          shouldAward = stats.completedToday >= achievement.requirement;
          break;
      }

      if (shouldAward) {
        const [newUserAchievement] = await db
          .insert(userAchievements)
          .values({
            userId,
            achievementId: achievement.id,
          })
          .returning();

        // Award points for achievement
        if (achievement.pointsReward > 0) {
          await db
            .update(users)
            .set({
              totalPoints: sql`${users.totalPoints} + ${achievement.pointsReward}`,
              updatedAt: new Date(),
            })
            .where(eq(users.id, userId));
        }

        newAchievements.push(newUserAchievement);
      }
    }

    return newAchievements;
  }

  // Reward operations
  async getAllRewards(): Promise<Reward[]> {
    return await db
      .select()
      .from(rewards)
      .where(eq(rewards.isActive, true));
  }

  async getUserRewards(userId: string): Promise<(UserReward & { reward: Reward })[]> {
    return await db
      .select({
        id: userRewards.id,
        userId: userRewards.userId,
        rewardId: userRewards.rewardId,
        redeemedAt: userRewards.redeemedAt,
        status: userRewards.status,
        reward: rewards,
      })
      .from(userRewards)
      .innerJoin(rewards, eq(userRewards.rewardId, rewards.id))
      .where(eq(userRewards.userId, userId))
      .orderBy(desc(userRewards.redeemedAt));
  }

  async redeemReward(userId: string, rewardId: string): Promise<UserReward> {
    const [reward, user] = await Promise.all([
      db.select().from(rewards).where(eq(rewards.id, rewardId)).limit(1),
      this.getUser(userId),
    ]);

    if (!reward[0]) throw new Error("Reward not found");
    if (!user) throw new Error("User not found");
    if (user.totalPoints < reward[0].cost) throw new Error("Insufficient points");

    // Deduct points and create reward redemption
    const results = await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          totalPoints: user.totalPoints - reward[0].cost,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      return await tx
        .insert(userRewards)
        .values({ userId, rewardId })
        .returning();
    });

    return results[0];
  }

  // User preferences
  async updateUserPreferences(userId: string, preferences: { language?: string; theme?: string }): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...preferences, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateUserRole(userId: string, role: string): Promise<User> {
    const updateData: any = { role: role as "parent" | "child", updatedAt: new Date() };
    
    // If user is becoming a parent and doesn't have a familyId, create one
    if (role === "parent") {
      const currentUser = await this.getUser(userId);
      if (!currentUser?.familyId) {
        updateData.familyId = `family_${userId}_${Date.now()}`;
      }
    }
    
    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  // Family operations
  async createChildUser(parentId: string, childData: InsertChildUser): Promise<User> {
    const parent = await this.getUser(parentId);
    if (!parent || parent.role !== "parent") {
      throw new Error("Only parents can create child accounts");
    }

    // Ensure parent has a familyId
    let familyId = parent.familyId;
    if (!familyId) {
      familyId = `family_${parentId}_${Date.now()}`;
      await db
        .update(users)
        .set({ familyId, updatedAt: new Date() })
        .where(eq(users.id, parentId));
    }

    const [child] = await db
      .insert(users)
      .values({
        ...childData,
        parentId,
        familyId,
        role: "child",
        totalPoints: 0,
      })
      .returning();

    return child;
  }

  async getChildren(parentId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.parentId, parentId));
  }

  async getFamilyMembers(familyId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.familyId, familyId));
  }

  async updateUserProfile(userId: string, updates: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  // Family invitation operations
  async createFamilyInvitation(invitationData: InsertFamilyInvitation): Promise<FamilyInvitation> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days
    
    const [invitation] = await db
      .insert(familyInvitations)
      .values({
        ...invitationData,
        expiresAt,
      })
      .returning();
    return invitation;
  }

  async getFamilyInvitations(familyId: string): Promise<FamilyInvitation[]> {
    return await db
      .select()
      .from(familyInvitations)
      .where(eq(familyInvitations.familyId, familyId));
  }

  async acceptFamilyInvitation(invitationId: string, userId: string): Promise<User> {
    // Get the invitation details
    const [invitation] = await db
      .select()
      .from(familyInvitations)
      .where(eq(familyInvitations.id, invitationId));
    
    if (!invitation) {
      throw new Error("Invitation not found");
    }

    if (invitation.status !== "pending") {
      throw new Error("Invitation is no longer valid");
    }

    if (new Date() > invitation.expiresAt) {
      throw new Error("Invitation has expired");
    }

    // Update user to join the family
    const [updatedUser] = await db
      .update(users)
      .set({
        familyId: invitation.familyId,
        parentId: invitation.invitedBy,
        role: "child",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    // Mark invitation as accepted
    await db
      .update(familyInvitations)
      .set({ status: "accepted" })
      .where(eq(familyInvitations.id, invitationId));

    return updatedUser;
  }

  async getFamilyInvitationByEmail(email: string, familyId: string): Promise<FamilyInvitation | undefined> {
    const [invitation] = await db
      .select()
      .from(familyInvitations)
      .where(
        and(
          eq(familyInvitations.email, email),
          eq(familyInvitations.familyId, familyId),
          eq(familyInvitations.status, "pending")
        )
      );
    return invitation;
  }

  // Family management operations
  async createFamily(familyData: InsertFamily): Promise<Family> {
    const [family] = await db
      .insert(families)
      .values(familyData)
      .returning();
    
    // Update the admin user to have this family ID
    await db
      .update(users)
      .set({ familyId: family.id, updatedAt: new Date() })
      .where(eq(users.id, familyData.adminUserId));
      
    return family;
  }

  async joinFamily(userId: string, familyId: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ familyId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async getFamilyByCode(familyCode: string): Promise<Family | undefined> {
    const [family] = await db
      .select()
      .from(families)
      .where(eq(families.id, familyCode));
    return family;
  }

  // Group task invitation operations
  async createGroupTaskInvitation(invitationData: InsertGroupTaskInvitation): Promise<GroupTaskInvitation> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days
    
    const [invitation] = await db
      .insert(groupTaskInvitations)
      .values({
        ...invitationData,
        expiresAt,
      })
      .returning();
    return invitation;
  }

  async getGroupTaskInvitations(taskId: string): Promise<GroupTaskInvitation[]> {
    return await db
      .select()
      .from(groupTaskInvitations)
      .where(eq(groupTaskInvitations.taskId, taskId));
  }

  async approveGroupTaskInvitation(invitationId: string): Promise<GroupTaskInvitation> {
    const [updatedInvitation] = await db
      .update(groupTaskInvitations)
      .set({ status: "approved" })
      .where(eq(groupTaskInvitations.id, invitationId))
      .returning();
    return updatedInvitation;
  }
}

export const storage = new DatabaseStorage();
