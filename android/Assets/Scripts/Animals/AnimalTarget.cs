using UnityEngine;

namespace CozyAnimalRingToss.Animals
{
    public sealed class AnimalTarget : MonoBehaviour
    {
        [SerializeField] private string displayName = "Peaches";
        [SerializeField] private int scoreValue = 120;
        [SerializeField] private float reactionDistance = 1.45f;
        [SerializeField] private float reactionSideStep = 0.48f;
        [SerializeField] private float reactionDuration = 0.75f;
        [SerializeField] private float idleBobAmplitude = 0.03f;
        [SerializeField] private float idleBobSpeed = 2.4f;
        [SerializeField] private float idleTurnAmplitude = 8f;
        [SerializeField] private Transform visualRoot;
        [SerializeField] private Collider scoreCollider;

        private Vector3 _basePosition;
        private float _reactionUntil;
        private float _reactionOffset;
        private bool _scoredThisRing;

        public string DisplayName => displayName;
        public int ScoreValue => scoreValue;
        public Collider ScoreCollider => scoreCollider;

        private void Awake()
        {
            if (visualRoot == null)
            {
                visualRoot = transform;
            }

            _basePosition = visualRoot.localPosition;
        }

        private void Update()
        {
            var time = Time.time;
            var bob = Mathf.Sin(time * idleBobSpeed + transform.position.x) * idleBobAmplitude;
            var blend = 0f;

            if (_reactionUntil > Time.time)
            {
                var normalized = (_reactionUntil - Time.time) / reactionDuration;
                blend = Mathf.Sin(normalized * Mathf.PI);
            }

            visualRoot.localPosition = new Vector3(
                Mathf.Lerp(visualRoot.localPosition.x, _basePosition.x + (_reactionOffset * blend), Time.deltaTime * 8f),
                _basePosition.y + bob + (blend * 0.06f),
                _basePosition.z
            );

            visualRoot.localRotation = Quaternion.Euler(
                0f,
                Mathf.Sin(time * 1.8f + transform.position.z) * idleTurnAmplitude - (_reactionOffset * blend * 20f),
                0f
            );
        }

        public bool ShouldReactTo(Vector3 ringPosition)
        {
            if (_reactionUntil > Time.time)
            {
                return false;
            }

            var planarDistance = Vector2.Distance(
                new Vector2(ringPosition.x, ringPosition.z),
                new Vector2(transform.position.x, transform.position.z)
            );

            return planarDistance < reactionDistance;
        }

        public void TriggerReaction(Vector3 ringPosition)
        {
            _reactionUntil = Time.time + reactionDuration;
            _reactionOffset = ringPosition.x < transform.position.x ? reactionSideStep : -reactionSideStep;
        }

        public bool TryScore(Vector3 ringPosition)
        {
            if (_scoredThisRing || scoreCollider == null)
            {
                return false;
            }

            var closest = scoreCollider.ClosestPoint(ringPosition);
            if (Vector3.Distance(closest, ringPosition) > 0.34f)
            {
                return false;
            }

            _scoredThisRing = true;
            return true;
        }

        public void ResetForNextRing()
        {
            _scoredThisRing = false;
        }

        public void ResetReaction()
        {
            _reactionUntil = 0f;
            _reactionOffset = 0f;
            _scoredThisRing = false;
            if (visualRoot != null)
            {
                visualRoot.localPosition = _basePosition;
                visualRoot.localRotation = Quaternion.identity;
            }
        }
    }
}
