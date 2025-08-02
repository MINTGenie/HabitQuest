import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users: any = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  customProfileImage: varchar("custom_profile_image"), // User uploaded profile image
  role: varchar("role", { enum: ["parent", "child"] }),
  familyId: varchar("family_id"), // Links family members together
  parentId: varchar("parent_id").references((): any => users.id),
  language: varchar("language", { enum: ["en", "de"] }).notNull().default("en"),
  theme: varchar("theme", { enum: ["default", "ocean", "sunset"] }).notNull().default("default"),
  totalPoints: integer("total_points").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  assignedToUserId: varchar("assigned_to_user_id").references(() => users.id), // For individual assignment
  familyId: varchar("family_id"), // For family-wide tasks
  title: text("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull(),
  points: integer("points").notNull().default(5),
  iconName: varchar("icon_name").notNull().default("star"),
  color: varchar("color").notNull().default("pastel-blue"),
  taskType: varchar("task_type", { enum: ["individual", "family", "group"] }).notNull().default("individual"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const taskCompletions = pgTable("task_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  completedAt: date("completed_at").notNull(),
  pointsEarned: integer("points_earned").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  iconName: varchar("icon_name").notNull(),
  category: varchar("category").notNull(),
  requirement: integer("requirement").notNull(),
  pointsReward: integer("points_reward").notNull().default(0),
});

export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  earnedAt: timestamp("earned_at").defaultNow(),
});

export const rewards = pgTable("rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  cost: integer("cost").notNull(),
  category: varchar("category").notNull(),
  iconName: varchar("icon_name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const userRewards = pgTable("user_rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  rewardId: varchar("reward_id").notNull().references(() => rewards.id),
  redeemedAt: timestamp("redeemed_at").defaultNow(),
  status: varchar("status", { enum: ["pending", "approved", "completed"] }).notNull().default("pending"),
});

// Family invitations table
export const familyInvitations = pgTable("family_invitations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyId: varchar("family_id").notNull(),
  email: varchar("email").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name"),
  invitedBy: varchar("invited_by").notNull(), // Parent's user ID
  status: varchar("status").notNull().default("pending"), // pending, accepted, expired
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Group task invitations for friend collaboration
export const groupTaskInvitations = pgTable("group_task_invitations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id),
  childEmail: varchar("child_email").notNull(),
  parentEmail: varchar("parent_email").notNull(), // Parent who needs to approve
  invitedBy: varchar("invited_by").notNull(), // Parent who sent invitation
  status: varchar("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Families table for better organization
export const families = pgTable("families", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  adminUserId: varchar("admin_user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  parent: one(users, { fields: [users.parentId], references: [users.id] }),
  children: many(users),
  tasks: many(tasks),
  taskCompletions: many(taskCompletions),
  userAchievements: many(userAchievements),
  userRewards: many(userRewards),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  user: one(users, { fields: [tasks.userId], references: [users.id] }),
  completions: many(taskCompletions),
}));

export const taskCompletionsRelations = relations(taskCompletions, ({ one }) => ({
  task: one(tasks, { fields: [taskCompletions.taskId], references: [tasks.id] }),
  user: one(users, { fields: [taskCompletions.userId], references: [users.id] }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] }),
}));

export const rewardsRelations = relations(rewards, ({ many }) => ({
  userRewards: many(userRewards),
}));

export const userRewardsRelations = relations(userRewards, ({ one }) => ({
  user: one(users, { fields: [userRewards.userId], references: [users.id] }),
  reward: one(rewards, { fields: [userRewards.rewardId], references: [rewards.id] }),
}));

export const familyInvitationsRelations = relations(familyInvitations, ({ one }) => ({
  invitedByUser: one(users, { fields: [familyInvitations.invitedBy], references: [users.id] }),
}));

export const groupTaskInvitationsRelations = relations(groupTaskInvitations, ({ one }) => ({
  task: one(tasks, { fields: [groupTaskInvitations.taskId], references: [tasks.id] }),
  invitedByUser: one(users, { fields: [groupTaskInvitations.invitedBy], references: [users.id] }),
}));

export const familiesRelations = relations(families, ({ one, many }) => ({
  admin: one(users, { fields: [families.adminUserId], references: [users.id] }),
  members: many(users),
}));

// Schemas for validation
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  customProfileImage: true,
  role: true,
  familyId: true,
  parentId: true,
  language: true,
  theme: true,
}).extend({
  role: z.enum(["parent", "child"]).optional(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

// Add child user schema for parents to create child accounts
export const insertChildUserSchema = createInsertSchema(users).pick({
  firstName: true,
  lastName: true,
  email: true,
  customProfileImage: true,
}).extend({
  role: z.literal("child"),
});

export const insertFamilyInvitationSchema = createInsertSchema(familyInvitations).omit({
  id: true,
  createdAt: true,
});

export const insertGroupTaskInvitationSchema = createInsertSchema(groupTaskInvitations).omit({
  id: true,
  createdAt: true,
});

export const insertFamilySchema = createInsertSchema(families).omit({
  id: true,
  createdAt: true,
});

export const insertTaskCompletionSchema = createInsertSchema(taskCompletions).omit({
  id: true,
  createdAt: true,
});

export const insertUserRewardSchema = createInsertSchema(userRewards).omit({
  id: true,
  redeemedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type TaskCompletion = typeof taskCompletions.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type Reward = typeof rewards.$inferSelect;
export type UserReward = typeof userRewards.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type InsertTaskCompletion = z.infer<typeof insertTaskCompletionSchema>;
export type InsertUserReward = z.infer<typeof insertUserRewardSchema>;
export type InsertChildUser = z.infer<typeof insertChildUserSchema>;
export type FamilyInvitation = typeof familyInvitations.$inferSelect;
export type InsertFamilyInvitation = z.infer<typeof insertFamilyInvitationSchema>;
export type GroupTaskInvitation = typeof groupTaskInvitations.$inferSelect;
export type InsertGroupTaskInvitation = z.infer<typeof insertGroupTaskInvitationSchema>;
export type Family = typeof families.$inferSelect;
export type InsertFamily = z.infer<typeof insertFamilySchema>;
