import { supabase } from './supabase';

/**
 * Lesson identifier type for type safety
 */
export type LessonId = 'm0l1' | 'm0l2' | 'm0l3' | 'm0l1p' | 'm0l2p' | 'm0l3p';

/**
 * Updates lesson progress in the database
 * @param userId - The user's ID
 * @param lessonId - The lesson identifier (e.g., 'm0l1p' for Module 0 Lesson 1 Progress)
 * @param progressStep - The progress step to set (higher values indicate more progress)
 */
export async function updateLessonProgress(
  userId: string, 
  lessonId: LessonId, 
  progressStep: number
): Promise<void> {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select(lessonId)
    .eq("id", userId)
    .single();

  if (fetchError) {
    console.error("Error fetching progress:", fetchError);
    return;
  }

  const currentProgress = userData[lessonId] ?? 0;
  const newProgress = Math.max(currentProgress, progressStep); // never go backward

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ [lessonId]: newProgress })
    .eq("id", userId)
    .select();

  if (updateError) {
    console.error("Error updating progress:", updateError);
  } else {
    console.log("Progress updated:", data);
  }
}

/**
 * Adds lesson score to the database with proper handling of first attempts
 * @param userId - The user's ID
 * @param lessonId - The lesson identifier (e.g., 'm0l1' for Module 0 Lesson 1 Score)
 * @param points - The points to add
 */
export async function addLessonScore(
  userId: string, 
  lessonId: LessonId, 
  points: number
): Promise<void> {
  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("score, lessons")
    .eq("id", userId)
    .single();

  if (fetchError) {
    console.error("Error fetching user data:", fetchError);
    return;
  }

  // Get the current lesson score
  const { data: lessonData, error: lessonError } = await supabase
    .from("users")
    .select(lessonId)
    .eq("id", userId)
    .single();

  if (lessonError) {
    console.error("Error fetching lesson data:", lessonError);
    return;
  }

  const totalScore = userData.score ?? 0;
  const lessonScore = lessonData[lessonId] ?? 0;
  const lessonCount = userData.lessons ?? 0;

  // First-time attempt only adds to total score
  const isFirstAttempt = lessonScore === 0;
  const newTotalScore = isFirstAttempt ? totalScore + points : totalScore;

  // Always update lesson score if it's higher
  const newLessonScore = Math.max(lessonScore, points);

  // Increment lesson counter only if first non-zero score
  const incrementLesson = isFirstAttempt && points > 0 ? lessonCount + 1 : lessonCount;

  const { data, error: updateError } = await supabase
    .from("users")
    .update({ 
      score: newTotalScore, 
      [lessonId]: newLessonScore, 
      lessons: incrementLesson 
    })
    .eq("id", userId)
    .select();

  if (updateError) {
    console.error("Error updating score:", updateError);
  } else {
    console.log("Score updated:", data);
  }
}

/**
 * Convenience function to update both progress and score for a lesson
 * @param userId - The user's ID
 * @param module - The module number (e.g., 0)
 * @param lesson - The lesson number (e.g., 1)
 * @param progressStep - The progress step to set
 * @param points - The points to add
 */
export async function updateLessonProgressAndScore(
  userId: string,
  module: number,
  lesson: number,
  progressStep: number,
  points: number
): Promise<void> {
  const progressId = `m${module}l${lesson}p` as LessonId;
  const scoreId = `m${module}l${lesson}` as LessonId;

  await Promise.all([
    updateLessonProgress(userId, progressId, progressStep),
    addLessonScore(userId, scoreId, points)
  ]);
}

/**
 * Get user's progress for a specific lesson
 * @param userId - The user's ID
 * @param lessonId - The lesson identifier
 * @returns The current progress value
 */
export async function getLessonProgress(
  userId: string, 
  lessonId: LessonId
): Promise<number> {
  const { data, error } = await supabase
    .from("users")
    .select(lessonId)
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Error fetching progress:", error);
    return 0;
  }

  return data[lessonId] ?? 0;
}

/**
 * Get user's score for a specific lesson
 * @param userId - The user's ID
 * @param lessonId - The lesson identifier
 * @returns The current score value
 */
export async function getLessonScore(
  userId: string, 
  lessonId: LessonId
): Promise<number> {
  const { data, error } = await supabase
    .from("users")
    .select(lessonId)
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Error fetching score:", error);
    return 0;
  }

  return data[lessonId] ?? 0;
}

/**
 * Camera game scoring configuration
 */
export interface CameraGameConfig {
  pointsPerCorrect: number; // Points for each correct answer
  totalQuestions: number;   // Total number of questions
  skipPenalty: number;      // Points for skipped questions (usually 0)
}

/**
 * Calculate camera game score based on correct answers and skips
 * @param correctAnswers - Number of correct answers
 * @param skippedAnswers - Number of skipped answers
 * @param config - Scoring configuration
 * @returns Total score for the camera game
 */
export function calculateCameraGameScore(
  correctAnswers: number,
  skippedAnswers: number,
  config: CameraGameConfig
): number {
  const correctPoints = correctAnswers * config.pointsPerCorrect;
  const skipPoints = skippedAnswers * config.skipPenalty;
  return correctPoints + skipPoints;
}

/**
 * Camera game result interface
 */
export interface CameraGameResult {
  correctAnswers: number;
  skippedAnswers: number;
  totalQuestions: number;
  score: number;
  pointsPerCorrect: number;
  skipPenalty: number;
}

/**
 * Process camera game completion and return detailed results
 * @param totalQuestions - Total number of questions in the game
 * @param correctAnswers - Number of questions answered correctly
 * @param pointsPerCorrect - Points awarded for each correct answer
 * @param skipPenalty - Points for skipped questions (usually 0)
 * @returns Detailed camera game results
 */
export function processCameraGameResult(
  totalQuestions: number,
  correctAnswers: number,
  pointsPerCorrect: number = 3,
  skipPenalty: number = 0
): CameraGameResult {
  const skippedAnswers = totalQuestions - correctAnswers;
  const score = calculateCameraGameScore(correctAnswers, skippedAnswers, {
    pointsPerCorrect,
    skipPenalty,
    totalQuestions
  });

  return {
    correctAnswers,
    skippedAnswers,
    totalQuestions,
    score,
    pointsPerCorrect,
    skipPenalty
  };
}

/**
 * Update lesson progress and score for camera game completion
 * @param userId - The user's ID
 * @param module - The module number
 * @param lesson - The lesson number
 * @param cameraGameResult - The camera game results
 * @param dragDropScore - Score from drag and drop game (if applicable)
 */
export async function updateCameraGameProgressAndScore(
  userId: string,
  module: number,
  lesson: number,
  cameraGameResult: CameraGameResult,
  dragDropScore: number = 0
): Promise<void> {
  const progressId = `m${module}l${lesson}p` as LessonId;
  const scoreId = `m${module}l${lesson}` as LessonId;
  
  const totalScore = dragDropScore + cameraGameResult.score;
  
  await Promise.all([
    updateLessonProgress(userId, progressId, 3), // Camera game completion
    addLessonScore(userId, scoreId, totalScore)
  ]);
}

/**
 * Default camera game configurations for different lessons
 */
export const CAMERA_GAME_CONFIGS = {
  lesson1: { pointsPerCorrect: 3, totalQuestions: 5, skipPenalty: 0 },
  lesson2: { pointsPerCorrect: 3, totalQuestions: 5, skipPenalty: 0 },
  lesson3: { pointsPerCorrect: 1, totalQuestions: 20, skipPenalty: 0 }, // Different for number game
} as const;
