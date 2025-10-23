/**
 * Example usage of the lesson progress utility functions
 * This file demonstrates how to use the utility functions in any lesson
 */

import { 
  updateLessonProgress, 
  addLessonScore, 
  updateLessonProgressAndScore,
  getLessonProgress,
  getLessonScore,
  processCameraGameResult,
  updateCameraGameProgressAndScore,
  CAMERA_GAME_CONFIGS
} from './lessonProgress';

// Example: How to use in a new lesson (e.g., Module 1, Lesson 1)
export async function exampleUsage() {
  const userId = "user-123";
  
  // Method 1: Update progress and score separately
  await updateLessonProgress(userId, 'm1l1p', 1); // Learning stage completed
  await addLessonScore(userId, 'm1l1', 50); // Game completed with 50 points
  
  // Method 2: Update both progress and score at once (convenience function)
  await updateLessonProgressAndScore(userId, 1, 1, 2, 75); // Module 1, Lesson 1, Progress 2, Score 75
  
  // Method 3: Get current progress and score
  const currentProgress = await getLessonProgress(userId, 'm1l1p');
  const currentScore = await getLessonScore(userId, 'm1l1');
  
  console.log(`Progress: ${currentProgress}, Score: ${currentScore}`);
}

// Example: Helper functions for a specific lesson
export async function updateLesson1Progress(userId: string, progressStep: number) {
  return updateLessonProgress(userId, 'm1l1p', progressStep);
}

export async function addLesson1Score(userId: string, points: number) {
  return addLessonScore(userId, 'm1l1', points);
}

// Example: Complete lesson flow
export async function completeLesson(userId: string) {
  // Step 1: Mark learning as complete
  await updateLessonProgress(userId, 'm1l1p', 1);
  
  // Step 2: Mark first game as complete
  await updateLessonProgress(userId, 'm1l1p', 2);
  await addLessonScore(userId, 'm1l1', 30);
  
  // Step 3: Mark second game as complete
  await updateLessonProgress(userId, 'm1l1p', 3);
  await addLessonScore(userId, 'm1l1', 45); // This will only add 15 points (45-30) to total score
  
  // Final score: 45 points (only first attempt counts toward total score)
}

// Example: Camera game with skip functionality
export async function completeCameraGame(userId: string) {
  const totalQuestions = 5;
  const completedQuestions = 3; // User completed 3 out of 5 questions
  const dragDropScore = 4; // From previous game
  
  // Process camera game results
  const cameraGameResult = processCameraGameResult(
    totalQuestions,
    completedQuestions,
    CAMERA_GAME_CONFIGS.lesson1.pointsPerCorrect,
    CAMERA_GAME_CONFIGS.lesson1.skipPenalty
  );
  
  console.log('Camera Game Results:', {
    correctAnswers: cameraGameResult.correctAnswers,
    skippedAnswers: cameraGameResult.skippedAnswers,
    totalScore: cameraGameResult.score
  });
  
  // Update progress and score
  await updateCameraGameProgressAndScore(
    userId,
    0, // module 0
    1, // lesson 1
    cameraGameResult,
    dragDropScore
  );
  
  // Result: 3 correct * 3 points = 9 points + 4 drag drop = 13 total points
  // 2 skipped questions = 0 points (as configured)
}
