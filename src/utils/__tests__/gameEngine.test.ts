import { describe, expect, it } from 'vitest';
import { GLOSSARY_ENTRIES } from '../../data/glossaryAndRules';
import {
  getSubtopicTotals,
  level1Staff,
  level2KitchenHotspots,
  level3Compartments,
  level3StorageItems,
  TOTAL_GAME_ITEMS,
} from '../../data/syllabusContent';
import type { AnswerRecord } from '../../types/game';
import {
  applyScoreDelta,
  calculateAnswerPoints,
  calculateGrade,
  calculateSubtopicMastery,
  calculateTimeBonus,
} from '../scoring';

describe('Scoring & Grading Engine', () => {
  it('awards +100 + streak*10 for correct answers and -40 for incorrect answers', () => {
    expect(calculateAnswerPoints(true, 0)).toBe(100);
    expect(calculateAnswerPoints(true, 3)).toBe(130);
    expect(calculateAnswerPoints(false, 5)).toBe(-40);
  });

  it('never allows arcade score to drop below zero', () => {
    expect(applyScoreDelta(20, -40)).toBe(0);
    expect(applyScoreDelta(0, -40)).toBe(0);
    expect(applyScoreDelta(100, 120)).toBe(220);
  });

  it('awards +2 pts per second left only in timed mode', () => {
    expect(calculateTimeBonus(50, false)).toBe(100);
    expect(calculateTimeBonus(50, true)).toBe(0);
    expect(calculateTimeBonus(0, false)).toBe(0);
  });

  it('assigns Grade A (>=85%), Grade B (60-84%), and Grade C (<60%) strictly by accuracy', () => {
    expect(calculateGrade(17, 20).grade).toBe('A'); // 85%
    expect(calculateGrade(20, 20).grade).toBe('A'); // 100%
    expect(calculateGrade(16, 20).grade).toBe('B'); // 80%
    expect(calculateGrade(12, 20).grade).toBe('B'); // 60%
    expect(calculateGrade(11, 20).grade).toBe('C'); // 55%
  });

  it('computes accurate subtopic mastery breakdown', () => {
    const totals = getSubtopicTotals();
    expect(totals['2.1']).toBe(6);
    expect(totals['2.2']).toBe(8);
    expect(totals['2.3']).toBe(6);

    const mockAnswers: Record<string, AnswerRecord> = {
      'hs-1': {
        itemId: 'hs-1',
        level: 2,
        subtopic: '2.1',
        isCorrect: true,
        userChoice: 'A',
        correctChoice: 'A',
        pointsAwarded: 100,
      },
      'staff-1': {
        itemId: 'staff-1',
        level: 1,
        subtopic: '2.2',
        isCorrect: false,
        userChoice: 'B',
        correctChoice: 'A',
        pointsAwarded: -40,
      },
    };
    const mastery = calculateSubtopicMastery(mockAnswers, totals);
    expect(mastery).toHaveLength(3);
    const sub21 = mastery.find((m) => m.code === '2.1')!;
    expect(sub21.correct).toBe(1);
    expect(sub21.total).toBe(6);
    expect(sub21.percentage).toBe(17);
  });
});

describe('KSSM SRT Form 5 Chapter 2 & PPTX Prototype Dataset Integrity', () => {
  it('contains 20 total items across Levels 1, 2, and 3 plus 20 bilingual glossary entries', () => {
    expect(level1Staff).toHaveLength(6);
    expect(level2KitchenHotspots).toHaveLength(8);
    expect(level3StorageItems).toHaveLength(6);
    expect(TOTAL_GAME_ITEMS).toBe(20);
    expect(GLOSSARY_ENTRIES).toHaveLength(20);
  });

  it('has 3 compliant and 3 non-compliant staff in Level 1 with PPTX PNG portraits', () => {
    const compliant = level1Staff.filter((s) => s.correctDecision === 'pass');
    const nonCompliant = level1Staff.filter(
      (s) => s.correctDecision === 'reject'
    );
    expect(compliant).toHaveLength(3);
    expect(nonCompliant).toHaveLength(3);

    for (const s of level1Staff) {
      expect(s.imagePath).toMatch(/^\.\/assets\/staff\/staff-\d\.png$/);
    }
    for (const s of nonCompliant) {
      expect(s.correctViolationIndex).toBeGreaterThanOrEqual(0);
      expect(s.correctViolationIndex).toBeLessThan(s.violationOptions.length);
    }
  });

  it('has valid percentage coordinates and options on all 8 Level 2 kitchen hotspots', () => {
    for (const hs of level2KitchenHotspots) {
      expect(hs.x).toBeGreaterThan(0);
      expect(hs.x).toBeLessThan(100);
      expect(hs.y).toBeGreaterThan(0);
      expect(hs.y).toBeLessThan(100);
      expect(hs.options).toHaveLength(3);
      expect(hs.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(hs.correctOptionIndex).toBeLessThan(3);
    }
  });

  it('maps every Level 3 storage item to a valid compartment and valid violation reason', () => {
    const compartmentIds = new Set(level3Compartments.map((c) => c.id));
    for (const item of level3StorageItems) {
      expect(compartmentIds.has(item.compartment)).toBe(true);
      if (!item.isSafe) {
        expect(item.correctViolationIndex).toBeGreaterThanOrEqual(0);
        expect(item.correctViolationIndex).toBeLessThan(
          item.violationOptions.length
        );
      }
    }
  });
});

describe('Full Game Store Playthrough, Skip Guard & Try Again Honesty', () => {
  it('locks first-try accuracy when retrying wrong answers, tracks skips, pauses on overlays, and completes all 3 levels', async () => {
    const { useGameStore } = await import('../../store/useGameStore');
    useGameStore.getState().resetMission('hub');

    useGameStore.getState().startMission('Aisyah QA', 'Form 5 SRT', 'timed', 'level1');
    expect(useGameStore.getState().currentStage).toBe('level1');
    expect(useGameStore.getState().timeLeft).toBe(120);

    // Activate timer (simulating user clicking Start Level 1)
    useGameStore.getState().setTimerActive(true);
    useGameStore.getState().tickTimer();
    expect(useGameStore.getState().timeLeft).toBe(119);

    // Timer pauses automatically while Handbook overlay is open
    useGameStore.getState().setActiveOverlay('handbook');
    useGameStore.getState().tickTimer();
    expect(useGameStore.getState().timeLeft).toBe(119);
    useGameStore.getState().setActiveOverlay(null);

    // Skip staff-2, verify skip flag, then answer wrong first and retry right
    useGameStore.getState().markItemSkipped('staff-2');
    expect(useGameStore.getState().skippedIds['staff-2']).toBe(true);

    const wrongFirst = useGameStore.getState().processAnswer({
      itemId: 'staff-2',
      level: 1,
      subtopic: '2.2',
      isCorrect: false,
      itemTitle: level1Staff[1].name,
      userChoice: 'APPROVE',
      correctChoice: 'REJECT',
      explanation: level1Staff[1].explanation,
      kssmReference: level1Staff[1].kssmReference,
    });
    expect(wrongFirst.wasFirstAttempt).toBe(true);
    expect(useGameStore.getState().skippedIds['staff-2']).toBeUndefined();
    expect(useGameStore.getState().answers['staff-2'].isCorrect).toBe(false);
    expect(useGameStore.getState().mistakes).toHaveLength(1);

    // "Try again" gets it right: marks retriedSolvedIds WITHOUT inflating official first-try accuracy
    const retryRight = useGameStore.getState().processAnswer({
      itemId: 'staff-2',
      level: 1,
      subtopic: '2.2',
      isCorrect: true,
      itemTitle: level1Staff[1].name,
      userChoice: 'REJECT',
      correctChoice: 'REJECT',
      explanation: level1Staff[1].explanation,
      kssmReference: level1Staff[1].kssmReference,
    });
    expect(retryRight.wasFirstAttempt).toBe(false);
    expect(retryRight.pointsAwarded).toBe(0);
    expect(useGameStore.getState().answers['staff-2'].isCorrect).toBe(false);
    expect(useGameStore.getState().retriedSolvedIds['staff-2']).toBe(true);

    // Answer remaining Level 1 staff correctly
    for (const staff of level1Staff) {
      if (staff.id === 'staff-2') continue;
      useGameStore.getState().processAnswer({
        itemId: staff.id,
        level: 1,
        subtopic: staff.subtopic,
        isCorrect: true,
        itemTitle: staff.name,
        userChoice: 'OK',
        correctChoice: 'OK',
        explanation: staff.explanation,
        kssmReference: staff.kssmReference,
      });
    }
    const l1Summary = useGameStore.getState().completeLevel(1, level1Staff.length);
    expect(l1Summary.correctCount).toBe(5); // 5/6 honest first-try score!
    useGameStore.getState().goToNextLevel(1);
    expect(useGameStore.getState().currentStage).toBe('level2');

    // Complete Level 2 (8 hotspots)
    for (const hs of level2KitchenHotspots) {
      useGameStore.getState().processAnswer({
        itemId: hs.id,
        level: 2,
        subtopic: hs.subtopic,
        isCorrect: true,
        itemTitle: hs.title,
        userChoice: hs.options[hs.correctOptionIndex],
        correctChoice: hs.options[hs.correctOptionIndex],
        explanation: hs.explanation,
        kssmReference: hs.textbookReference,
      });
    }
    useGameStore.getState().completeLevel(2, level2KitchenHotspots.length);
    useGameStore.getState().goToNextLevel(2);
    expect(useGameStore.getState().currentStage).toBe('level3');

    // Complete Level 3 (6 storage items)
    for (const item of level3StorageItems) {
      useGameStore.getState().processAnswer({
        itemId: item.id,
        level: 3,
        subtopic: item.subtopic,
        isCorrect: true,
        itemTitle: item.name,
        userChoice: 'OK',
        correctChoice: 'OK',
        explanation: item.defectReason,
        kssmReference: item.kssmReference,
      });
    }
    useGameStore.getState().completeLevel(3, level3StorageItems.length);
    useGameStore.getState().goToNextLevel(3);

    const finalState = useGameStore.getState();
    expect(finalState.currentStage).toBe('report');
    expect(Object.keys(finalState.answers)).toHaveLength(TOTAL_GAME_ITEMS);
    expect(finalState.mistakes).toHaveLength(1);

    const correctCount = Object.values(finalState.answers).filter(
      (a) => a.isCorrect
    ).length;
    expect(correctCount).toBe(19);
    const grade = calculateGrade(correctCount, TOTAL_GAME_ITEMS);
    expect(grade.grade).toBe('A'); // 95%
  });
});
