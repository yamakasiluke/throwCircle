using CozyAnimalRingToss.Core;
using TMPro;
using UnityEngine;

namespace CozyAnimalRingToss.UI
{
    public sealed class HUDController : MonoBehaviour
    {
        [SerializeField] private TMP_Text scoreLabel;
        [SerializeField] private TMP_Text bestScoreLabel;
        [SerializeField] private TMP_Text ringsLabel;
        [SerializeField] private TMP_Text messageLabel;
        [SerializeField] private GameObject resultPanel;
        [SerializeField] private TMP_Text resultLabel;

        private void OnEnable()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.StateChanged += Refresh;
            }
        }

        private void Start()
        {
            Refresh();
        }

        private void OnDisable()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.StateChanged -= Refresh;
            }
        }

        public void RestartRound()
        {
            GameManager.Instance?.RestartRound();
            Refresh();
        }

        private void Refresh()
        {
            if (GameManager.Instance == null)
            {
                return;
            }

            var game = GameManager.Instance;

            if (scoreLabel != null)
            {
                scoreLabel.text = $"Score\n{game.Score}";
            }

            if (bestScoreLabel != null)
            {
                bestScoreLabel.text = $"Best\n{game.BestScore}";
            }

            if (ringsLabel != null)
            {
                ringsLabel.text = $"Rings\n{game.RingsRemaining}/{game.TotalRings}";
            }

            if (messageLabel != null)
            {
                messageLabel.text = game.RoundMessage;
            }

            if (resultPanel != null)
            {
                resultPanel.SetActive(game.Phase == GamePhase.RoundComplete);
            }

            if (resultLabel != null)
            {
                resultLabel.text = $"You finished with {game.Score} points.";
            }
        }
    }
}
