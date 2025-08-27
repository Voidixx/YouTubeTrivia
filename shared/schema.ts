import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const triviaCategories = pgTable("trivia_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  description: text("description").notNull(),
});

export const triviaQuestions = pgTable("trivia_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => triviaCategories.id),
  difficulty: text("difficulty").notNull(), // Easy, Medium, Hard, Expert
  question: text("question").notNull(),
  answers: jsonb("answers").$type<string[]>().notNull(), // Array of 4 answer options
  correctAnswer: integer("correct_answer").notNull(), // Index 0-3
  explanation: text("explanation").notNull(),
  aiGenerated: boolean("ai_generated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gameRounds = pgTable("game_rounds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => triviaCategories.id),
  difficulty: text("difficulty").notNull(),
  status: text("status").notNull(), // 'category_voting', 'difficulty_selection', 'in_progress', 'completed'
  currentQuestion: integer("current_question").default(0),
  totalQuestions: integer("total_questions").default(15),
  participants: integer("participants").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roundId: varchar("round_id").references(() => gameRounds.id),
  userId: varchar("user_id").notNull(),
  voteType: text("vote_type").notNull(), // 'category', 'answer'
  voteValue: text("vote_value").notNull(),
  questionId: varchar("question_id").references(() => triviaQuestions.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTriviaCategorySchema = createInsertSchema(triviaCategories).omit({
  id: true,
});

export const insertTriviaQuestionSchema = createInsertSchema(triviaQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertGameRoundSchema = createInsertSchema(gameRounds).omit({
  id: true,
  createdAt: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export type TriviaCategory = typeof triviaCategories.$inferSelect;
export type InsertTriviaCategory = z.infer<typeof insertTriviaCategorySchema>;

export type TriviaQuestion = typeof triviaQuestions.$inferSelect;
export type InsertTriviaQuestion = z.infer<typeof insertTriviaQuestionSchema>;

export type GameRound = typeof gameRounds.$inferSelect;
export type InsertGameRound = z.infer<typeof insertGameRoundSchema>;

export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;

// Game state types
export interface GameState {
  phase: 'category_voting' | 'difficulty_selection' | 'question' | 'results' | 'game_over';
  currentRound: GameRound | null;
  currentQuestion: TriviaQuestion | null;
  categories: TriviaCategory[];
  categoryVotes: Record<string, number>;
  answerVotes: Record<string, number>;
  participants: number;
  countdown: number;
  questionNumber: number;
  totalQuestions: number;
  difficulty: string;
  correctAnswer: string | null;
  explanation: string | null;
}

export interface WebSocketMessage {
  type: 'game_state' | 'vote_category' | 'vote_answer' | 'select_difficulty' | 'countdown_update' | 'next_question' | 'show_results' | 'error';
  data?: any;
  userId?: string;
}
