import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ActiveOverlay,
  AnswerRecord,
  GameMode,
  GameStage,
  LevelSummary,
  MistakeRecord,
  SubtopicCode,
} from '../types/game';
import {
  applyScoreDelta,
  calculateAnswerPoints,
  calculateTimeBonus,
  LEVEL_DURATION_SECONDS,
} from '../utils/scoring';

export interface ProcessAnswerPayload {
  itemId: string;
  level: 1 | 2 | 3;
  subtopic: SubtopicCode;
  isCorrect: boolean;
  itemTitle: string;
  userChoice: string;
  correctChoice: string;
  explanation: string;
  kssmReference: string;
}

interface GameStoreState {
  currentStage: GameStage;
  activeOverlay: ActiveOverlay;
  gameMode: GameMode;
  playerName: string;
  playerClass: string;
  score: number;
  streak: number;
  bestStreak: number;
  timeLeft: number;
  isTimerActive: boolean;
  isMuted: boolean;
  narrationEnabled: boolean;
  narrationRate: number;
  voiceProfile: 'emma' | 'sonia' | 'ryan' | 'browser';
  browserVoiceName: string;
  /** First-try locked answers used for honest Grade A/B/C & subtopic mastery */
  answers: Record<string, AnswerRecord>;
  /** Items answered wrongly on first try, then mastered via "Try again" or "Retry Mistakes" */
  retriedSolvedIds: Record<string, boolean>;
  /** Items the player clicked Skip on and has not answered yet */
  skippedIds: Record<string, boolean>;
  mistakes: MistakeRecord[];
  levelSummaries: Partial<Record<1 | 2 | 3, LevelSummary>>;

  // Actions
  setStage: (stage: GameStage) => void;
  setActiveOverlay: (overlay: ActiveOverlay) => void;
  updateProfileAndSettings: (settings: {
    playerName?: string;
    playerClass?: string;
    gameMode?: GameMode;
    narrationEnabled?: boolean;
    narrationRate?: number;
    voiceProfile?: 'emma' | 'sonia' | 'ryan' | 'browser';
    browserVoiceName?: string;
  }) => void;
  startMission: (
    name?: string,
    playerClass?: string,
    mode?: GameMode,
    targetStage?: 'level1' | 'level2' | 'level3'
  ) => void;
  processAnswer: (payload: ProcessAnswerPayload) => {
    pointsAwarded: number;
    wasFirstAttempt: boolean;
  };
  markItemSkipped: (itemId: string) => void;
  completeLevel: (level: 1 | 2 | 3, totalItemsInLevel: number) => LevelSummary;
  goToNextLevel: (fromLevel: 1 | 2 | 3) => void;
  resetMission: (returnStage?: GameStage) => void;
  tickTimer: () => void;
  setTimeLeft: (seconds: number) => void;
  setTimerActive: (active: boolean) => void;
  toggleMute: () => void;
  toggleNarration: () => void;
}

const initialMissionState = {
  currentStage: 'cover' as GameStage,
  activeOverlay: null as ActiveOverlay,
  gameMode: 'practice' as GameMode,
  playerName: '',
  playerClass: 'Form 5 SRT',
  score: 0,
  streak: 0,
  bestStreak: 0,
  timeLeft: LEVEL_DURATION_SECONDS,
  isTimerActive: false,
  isMuted: false,
  narrationEnabled: false,
  narrationRate: 1.0,
  voiceProfile: 'emma' as 'emma' | 'sonia' | 'ryan' | 'browser',
  browserVoiceName: '',
  answers: {} as Record<string, AnswerRecord>,
  retriedSolvedIds: {} as Record<string, boolean>,
  skippedIds: {} as Record<string, boolean>,
  mistakes: [] as MistakeRecord[],
  levelSummaries: {} as Partial<Record<1 | 2 | 3, LevelSummary>>,
};

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      ...initialMissionState,

      setStage: (stage) => {
        const state = get();
        const isPlayable =
          stage === 'level1' || stage === 'level2' || stage === 'level3';
        set({
          currentStage: stage,
          activeOverlay: null,
          timeLeft: isPlayable ? LEVEL_DURATION_SECONDS : state.timeLeft,
          // Levels start on their Intro Briefing screen, so timer activates when Start Level is clicked
          isTimerActive: false,
        });
      },

      setActiveOverlay: (overlay) => set({ activeOverlay: overlay }),

      updateProfileAndSettings: (settings) => {
        set((state) => ({
          playerName:
            settings.playerName !== undefined
              ? settings.playerName
              : state.playerName,
          playerClass:
            settings.playerClass !== undefined
              ? settings.playerClass
              : state.playerClass,
          gameMode: settings.gameMode ?? state.gameMode,
          narrationEnabled:
            settings.narrationEnabled !== undefined
              ? settings.narrationEnabled
              : state.narrationEnabled,
          narrationRate: settings.narrationRate ?? state.narrationRate,
          voiceProfile: settings.voiceProfile ?? state.voiceProfile,
          browserVoiceName:
            settings.browserVoiceName !== undefined
              ? settings.browserVoiceName
              : state.browserVoiceName,
        }));
      },

      startMission: (name, playerClass, mode, targetStage = 'level1') => {
        const state = get();
        const nextMode = mode ?? state.gameMode;
        const nextName =
          name !== undefined ? name.trim() : state.playerName.trim();
        const nextClass =
          playerClass !== undefined
            ? playerClass.trim() || 'Form 5 SRT'
            : state.playerClass || 'Form 5 SRT';

        set({
          playerName: nextName,
          playerClass: nextClass,
          gameMode: nextMode,
          currentStage: targetStage,
          activeOverlay: null,
          timeLeft: LEVEL_DURATION_SECONDS,
          isTimerActive: false,
        });
      },

      processAnswer: (payload) => {
        const state = get();
        const existing = state.answers[payload.itemId];

        // Remove from skipped once attempted
        const nextSkipped = { ...state.skippedIds };
        delete nextSkipped[payload.itemId];

        // Already answered on first try: allow "Try again" learning without inflating official first-try grade
        if (existing) {
          if (payload.isCorrect && !existing.isCorrect) {
            set({
              skippedIds: nextSkipped,
              retriedSolvedIds: {
                ...state.retriedSolvedIds,
                [payload.itemId]: true,
              },
            });
          } else {
            set({ skippedIds: nextSkipped });
          }
          return { pointsAwarded: 0, wasFirstAttempt: false };
        }

        const pointsAwarded = calculateAnswerPoints(
          payload.isCorrect,
          state.streak
        );
        const nextScore = applyScoreDelta(state.score, pointsAwarded);
        const nextStreak = payload.isCorrect ? state.streak + 1 : 0;
        const nextBestStreak = Math.max(state.bestStreak, nextStreak);

        const newAnswer: AnswerRecord = {
          itemId: payload.itemId,
          level: payload.level,
          subtopic: payload.subtopic,
          isCorrect: payload.isCorrect,
          userChoice: payload.userChoice,
          correctChoice: payload.correctChoice,
          pointsAwarded,
        };

        const nextMistakes = payload.isCorrect
          ? state.mistakes
          : [
              ...state.mistakes,
              {
                id: payload.itemId,
                level: payload.level,
                itemTitle: payload.itemTitle,
                userChoice: payload.userChoice,
                correctChoice: payload.correctChoice,
                explanation: payload.explanation,
                kssmReference: payload.kssmReference,
                subtopic: payload.subtopic,
              },
            ];

        set({
          score: nextScore,
          streak: nextStreak,
          bestStreak: nextBestStreak,
          answers: {
            ...state.answers,
            [payload.itemId]: newAnswer,
          },
          skippedIds: nextSkipped,
          mistakes: nextMistakes,
        });

        return { pointsAwarded, wasFirstAttempt: true };
      },

      markItemSkipped: (itemId) => {
        const state = get();
        if (state.answers[itemId]) return;
        set({
          skippedIds: {
            ...state.skippedIds,
            [itemId]: true,
          },
        });
      },

      completeLevel: (level, totalItemsInLevel) => {
        const state = get();
        const levelAnswers = Object.values(state.answers).filter(
          (ans) => ans.level === level
        );
        const correctCount = levelAnswers.filter((ans) => ans.isCorrect).length;
        const alreadyCompleted = Boolean(state.levelSummaries[level]);
        const timeBonus = alreadyCompleted
          ? state.levelSummaries[level]!.timeBonus
          : calculateTimeBonus(state.timeLeft, state.gameMode === 'practice');

        const summary: LevelSummary = {
          level,
          correctCount,
          totalCount: totalItemsInLevel,
          timeBonus,
        };

        set({
          score: alreadyCompleted ? state.score : state.score + timeBonus,
          isTimerActive: false,
          levelSummaries: {
            ...state.levelSummaries,
            [level]: summary,
          },
        });

        return summary;
      },

      goToNextLevel: (fromLevel) => {
        const nextStage: GameStage =
          fromLevel === 1 ? 'level2' : fromLevel === 2 ? 'level3' : 'report';
        set({
          currentStage: nextStage,
          activeOverlay: null,
          timeLeft: LEVEL_DURATION_SECONDS,
          isTimerActive: false,
        });
      },

      resetMission: (returnStage = 'hub') => {
        const state = get();
        set({
          ...initialMissionState,
          currentStage: returnStage,
          isMuted: state.isMuted,
          narrationEnabled: state.narrationEnabled,
          narrationRate: state.narrationRate,
          voiceProfile: state.voiceProfile,
          browserVoiceName: state.browserVoiceName,
          gameMode: state.gameMode,
          playerName: state.playerName,
          playerClass: state.playerClass,
        });
      },

      tickTimer: () => {
        const state = get();
        if (
          !state.isTimerActive ||
          state.gameMode === 'practice' ||
          state.activeOverlay !== null
        ) {
          return;
        }
        if (state.timeLeft <= 1) {
          set({ timeLeft: 0, isTimerActive: false });
        } else {
          set({ timeLeft: state.timeLeft - 1 });
        }
      },

      setTimeLeft: (seconds) => set({ timeLeft: Math.max(0, seconds) }),

      setTimerActive: (active) => set({ isTimerActive: active }),

      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

      toggleNarration: () =>
        set((state) => ({ narrationEnabled: !state.narrationEnabled })),
    }),
    {
      name: 'kitchen-inspector-srt-sanitation-v1',
      partialize: (state) => ({
        currentStage: state.currentStage,
        gameMode: state.gameMode,
        playerName: state.playerName,
        playerClass: state.playerClass,
        score: state.score,
        streak: state.streak,
        bestStreak: state.bestStreak,
        timeLeft: state.timeLeft,
        isMuted: state.isMuted,
        narrationEnabled: state.narrationEnabled,
        narrationRate: state.narrationRate,
        voiceProfile: state.voiceProfile,
        browserVoiceName: state.browserVoiceName,
        answers: state.answers,
        retriedSolvedIds: state.retriedSolvedIds,
        skippedIds: state.skippedIds,
        mistakes: state.mistakes,
        levelSummaries: state.levelSummaries,
      }),
    }
  )
);
