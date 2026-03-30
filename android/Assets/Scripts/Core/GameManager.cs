using System;
using CozyAnimalRingToss.Animals;
using UnityEngine;

namespace CozyAnimalRingToss.Core
{
    public sealed class GameManager : MonoBehaviour
    {
        public const string BestScoreKey = "cozy-animal-ring-toss-best-score";

        [SerializeField] private int totalRings = 7;
        [SerializeField] private string initialMessage = "Flick a ring toward a pet to start the fair game.";

        public static GameManager Instance { get; private set; }

        public event Action StateChanged;

        public GamePhase Phase { get; private set; } = GamePhase.Aiming;
        public int Score { get; private set; }
        public int BestScore { get; private set; }
        public int RingsRemaining { get; private set; }
        public int TotalRings => totalRings;
        public string RoundMessage { get; private set; }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }

            Instance = this;
            BestScore = PlayerPrefs.GetInt(BestScoreKey, 0);
            ResetRoundState(initialMessage);
        }

        public void BeginThrow()
        {
            if (Phase != GamePhase.Aiming)
            {
                return;
            }

            Phase = GamePhase.RingInFlight;
            RoundMessage = "The pets are watching. Land a clean toss.";
            NotifyChanged();
        }

        public void MarkSettling()
        {
            if (Phase != GamePhase.RingInFlight)
            {
                return;
            }

            Phase = GamePhase.Settling;
            NotifyChanged();
        }

        public void ScoreAnimal(AnimalTarget animal)
        {
            if (animal == null || Phase == GamePhase.RoundComplete)
            {
                return;
            }

            Score += animal.ScoreValue;
            RoundMessage = $"{animal.DisplayName} cheers. +{animal.ScoreValue} points.";
            NotifyChanged();
        }

        public void ResolveRing()
        {
            RingsRemaining = Mathf.Max(0, RingsRemaining - 1);
            BestScore = Mathf.Max(BestScore, Score);
            PlayerPrefs.SetInt(BestScoreKey, BestScore);
            PlayerPrefs.Save();

            if (RingsRemaining == 0)
            {
                Phase = GamePhase.RoundComplete;
                RoundMessage = Score >= BestScore
                    ? "New best score. The pets want another round."
                    : "Round complete. Reset for another cozy toss.";
            }
            else
            {
                Phase = GamePhase.Aiming;
                RoundMessage = $"{RingsRemaining} rings left. Pick your next target.";
            }

            NotifyChanged();
        }

        public void RestartRound()
        {
            ResetRoundState("Fresh ribbons, fresh rings, fresh crowd.");
            foreach (var animal in FindObjectsOfType<AnimalTarget>())
            {
                animal.ResetReaction();
            }
        }

        private void ResetRoundState(string message)
        {
            Score = 0;
            RingsRemaining = totalRings;
            Phase = GamePhase.Aiming;
            RoundMessage = message;
            NotifyChanged();
        }

        private void NotifyChanged()
        {
            StateChanged?.Invoke();
        }
    }
}
