import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '../store';

export function HUD() {
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const ringsRemaining = useGameStore((state) => state.ringsRemaining);
  const totalRings = useGameStore((state) => state.totalRings);
  const roundMessage = useGameStore((state) => state.roundMessage);
  const phase = useGameStore((state) => state.phase);
  const restartRound = useGameStore((state) => state.restartRound);

  return (
    <>
      <header className="hud" data-testid="hud">
        <div className="brand">
          <span className="eyebrow">Pet Fair</span>
          <h1>Cozy Animal Ring Toss</h1>
        </div>
        <div className="scoreboard" data-testid="scoreboard">
          <article data-testid="score-card">
            <span>Score</span>
            <strong data-testid="score-value">{score}</strong>
          </article>
          <article data-testid="best-card">
            <span>Best</span>
            <strong data-testid="best-value">{bestScore}</strong>
          </article>
          <article data-testid="rings-card">
            <span>Rings</span>
            <strong data-testid="rings-value">
              {ringsRemaining}/{totalRings}
            </strong>
          </article>
        </div>
      </header>

      <motion.section
        className="message-card"
        data-testid="round-message"
        key={roundMessage}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {roundMessage}
      </motion.section>

      <AnimatePresence>
        {phase === 'round_complete' ? (
          <motion.section
            className="result-modal"
            data-testid="result-modal"
            initial={{ opacity: 0, y: 32, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
          >
            <span className="eyebrow">Round Complete</span>
            <h2>The crowd wants one more toss.</h2>
            <p>
              You finished with <strong>{score}</strong> points and <strong>{bestScore}</strong> as
              your best fair score.
            </p>
            <button type="button" onClick={restartRound}>
              Play Again
            </button>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}
