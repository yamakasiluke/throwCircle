import { create } from 'zustand';

export type Phase = 'aiming' | 'ring_in_flight' | 'settling' | 'round_complete';
export type AnimalSpecies = 'cat' | 'dog';

export type AnimalState = {
  id: string;
  species: AnimalSpecies;
  name: string;
  laneX: number;
  basePosition: [number, number, number];
  scoreValue: number;
  reactionUntil: number;
  reactionOffset: number;
  lastScoredAt: number | null;
};

export type ActiveRingState = {
  id: number;
  thrown: boolean;
  scoredTargetId: string | null;
};

type GameStore = {
  phase: Phase;
  score: number;
  bestScore: number;
  ringsRemaining: number;
  totalRings: number;
  animals: AnimalState[];
  activeRing: ActiveRingState;
  roundMessage: string;
  throwRing: () => void;
  markSettling: () => void;
  ringResolved: () => void;
  scoreTarget: (animalId: string) => void;
  triggerReaction: (animalId: string, offset: number) => void;
  restartRound: () => void;
};

const TOTAL_RINGS = 7;
const BEST_SCORE_KEY = 'cozy-animal-ring-toss-best-score';

const now = () => performance.now();

const createAnimals = (): AnimalState[] => [
  {
    id: 'cat-peaches',
    species: 'cat',
    name: 'Peaches',
    laneX: -2.7,
    basePosition: [-2.7, 0.56, -6.4],
    scoreValue: 120,
    reactionUntil: 0,
    reactionOffset: 0,
    lastScoredAt: null
  },
  {
    id: 'dog-biscuit',
    species: 'dog',
    name: 'Biscuit',
    laneX: 0,
    basePosition: [0, 0.62, -7.6],
    scoreValue: 160,
    reactionUntil: 0,
    reactionOffset: 0,
    lastScoredAt: null
  },
  {
    id: 'cat-mochi',
    species: 'cat',
    name: 'Mochi',
    laneX: 2.8,
    basePosition: [2.8, 0.56, -6.9],
    scoreValue: 140,
    reactionUntil: 0,
    reactionOffset: 0,
    lastScoredAt: null
  }
];

const readBestScore = () => {
  if (typeof window === 'undefined') {
    return 0;
  }

  const value = window.localStorage.getItem(BEST_SCORE_KEY);
  return value ? Number.parseInt(value, 10) || 0 : 0;
};

const writeBestScore = (score: number) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  }
};

export const useGameStore = create<GameStore>((set, get) => ({
  phase: 'aiming',
  score: 0,
  bestScore: readBestScore(),
  ringsRemaining: TOTAL_RINGS,
  totalRings: TOTAL_RINGS,
  animals: createAnimals(),
  activeRing: { id: 1, thrown: false, scoredTargetId: null },
  roundMessage: 'Flick a ring toward a pet to start the fair game.',
  throwRing: () =>
    set((state) => {
      if (state.phase !== 'aiming') {
        return state;
      }

      return {
        phase: 'ring_in_flight',
        roundMessage: 'The pets are watching. Land a clean toss.',
        activeRing: {
          ...state.activeRing,
          thrown: true,
          scoredTargetId: null
        }
      };
    }),
  markSettling: () =>
    set((state) => {
      if (state.phase !== 'ring_in_flight') {
        return state;
      }

      return {
        ...state,
        phase: 'settling'
      };
    }),
  ringResolved: () =>
    set((state) => {
      const remaining = Math.max(0, state.ringsRemaining - 1);
      const bestScore = Math.max(state.bestScore, state.score);
      writeBestScore(bestScore);

      if (remaining === 0) {
        return {
          ...state,
          phase: 'round_complete',
          ringsRemaining: 0,
          bestScore,
          roundMessage:
            state.score >= bestScore
              ? 'New best score. The pets want another round.'
              : 'Round complete. Reset for another cozy toss.'
        };
      }

      return {
        ...state,
        phase: 'aiming',
        ringsRemaining: remaining,
        bestScore,
        activeRing: {
          id: state.activeRing.id + 1,
          thrown: false,
          scoredTargetId: null
        },
        animals: state.animals.map((animal) => ({
          ...animal,
          reactionUntil: 0,
          reactionOffset: 0
        })),
        roundMessage: `${remaining} rings left. Pick your next target.`
      };
    }),
  scoreTarget: (animalId) =>
    set((state) => {
      if (!state.activeRing.thrown || state.activeRing.scoredTargetId === animalId) {
        return state;
      }

      const target = state.animals.find((animal) => animal.id === animalId);
      if (!target) {
        return state;
      }

      return {
        ...state,
        score: state.score + target.scoreValue,
        activeRing: {
          ...state.activeRing,
          scoredTargetId: animalId
        },
        roundMessage: `${target.name} cheers. +${target.scoreValue} points.`
      };
    }),
  triggerReaction: (animalId, offset) =>
    set((state) => ({
      ...state,
      animals: state.animals.map((animal) =>
        animal.id === animalId
          ? {
              ...animal,
              reactionUntil: now() + 750,
              reactionOffset: offset,
              lastScoredAt: animal.lastScoredAt
            }
          : animal
      )
    })),
  restartRound: () =>
    set((state) => ({
      ...state,
      phase: 'aiming',
      score: 0,
      ringsRemaining: TOTAL_RINGS,
      totalRings: TOTAL_RINGS,
      animals: createAnimals(),
      activeRing: { id: state.activeRing.id + 1, thrown: false, scoredTargetId: null },
      roundMessage: 'Fresh ribbons, fresh rings, fresh crowd.'
    }))
}));
