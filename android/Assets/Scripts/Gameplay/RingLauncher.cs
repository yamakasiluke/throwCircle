using System.Collections;
using CozyAnimalRingToss.Animals;
using CozyAnimalRingToss.Core;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CozyAnimalRingToss.Gameplay
{
    public sealed class RingLauncher : MonoBehaviour
    {
        [SerializeField] private RingProjectile ringProjectile;
        [SerializeField] private Camera gameplayCamera;
        [SerializeField] private LayerMask laneMask = ~0;
        [SerializeField] private Vector3 ringSpawnPosition = new(0f, 0.82f, 0.95f);
        [SerializeField] private Vector3 ringSpawnRotationEuler = new(90f, 0f, 0f);
        [SerializeField] private AnimalTarget[] animals;

        private Plane _groundPlane;
        private Vector3? _dragStart;
        private Vector3? _dragCurrent;
        private Coroutine _resolveRoutine;
        private bool _ringScored;

        private void Awake()
        {
            _groundPlane = new Plane(Vector3.up, Vector3.zero);
        }

        private void Start()
        {
            if (gameplayCamera == null)
            {
                gameplayCamera = Camera.main;
            }

            ResetRing();
        }

        private void Update()
        {
            if (gameplayCamera == null || ringProjectile == null)
            {
                return;
            }

            HandleInput();

            if (!ringProjectile.IsLive)
            {
                return;
            }

            var position = ringProjectile.transform.position;

            foreach (var animal in animals)
            {
                if (animal == null)
                {
                    continue;
                }

                if (animal.ShouldReactTo(position))
                {
                    animal.TriggerReaction(position);
                }

                if (!_ringScored && animal.TryScore(position))
                {
                    _ringScored = true;
                    GameManager.Instance.ScoreAnimal(animal);
                }
            }
        }

        private void OnEnable()
        {
            if (ringProjectile == null)
            {
                return;
            }

            ringProjectile.StartedSettling += HandleSettling;
            ringProjectile.StoppedMoving += HandleStoppedMoving;
        }

        private void OnDisable()
        {
            if (ringProjectile == null)
            {
                return;
            }

            ringProjectile.StartedSettling -= HandleSettling;
            ringProjectile.StoppedMoving -= HandleStoppedMoving;
        }

        private void HandleInput()
        {
            if (GameManager.Instance == null || GameManager.Instance.Phase != GamePhase.Aiming)
            {
                return;
            }

            if (Touchscreen.current != null && Touchscreen.current.primaryTouch.press.isPressed)
            {
                var phase = Touchscreen.current.primaryTouch.phase.ReadValue();
                var screenPosition = Touchscreen.current.primaryTouch.position.ReadValue();
                HandlePointerPhase(phase, screenPosition);
                return;
            }

            if (Mouse.current == null)
            {
                return;
            }

            var mousePosition = Mouse.current.position.ReadValue();
            if (Mouse.current.leftButton.wasPressedThisFrame)
            {
                BeginDrag(mousePosition);
            }
            else if (Mouse.current.leftButton.isPressed)
            {
                ContinueDrag(mousePosition);
            }
            else if (Mouse.current.leftButton.wasReleasedThisFrame)
            {
                EndDrag(mousePosition);
            }
        }

        private void HandlePointerPhase(UnityEngine.InputSystem.TouchPhase phase, Vector2 screenPosition)
        {
            switch (phase)
            {
                case UnityEngine.InputSystem.TouchPhase.Began:
                    BeginDrag(screenPosition);
                    break;
                case UnityEngine.InputSystem.TouchPhase.Moved:
                case UnityEngine.InputSystem.TouchPhase.Stationary:
                    ContinueDrag(screenPosition);
                    break;
                case UnityEngine.InputSystem.TouchPhase.Ended:
                case UnityEngine.InputSystem.TouchPhase.Canceled:
                    EndDrag(screenPosition);
                    break;
            }
        }

        private void BeginDrag(Vector2 screenPosition)
        {
            if (!TryGetGroundPoint(screenPosition, out var point))
            {
                return;
            }

            _dragStart = point;
            _dragCurrent = point;
        }

        private void ContinueDrag(Vector2 screenPosition)
        {
            if (_dragStart == null || !TryGetGroundPoint(screenPosition, out var point))
            {
                return;
            }

            point.x = Mathf.Clamp(point.x, -2.2f, 2.2f);
            point.z = Mathf.Clamp(point.z, 0.2f, 2.7f);
            _dragCurrent = point;
        }

        private void EndDrag(Vector2 screenPosition)
        {
            if (_dragStart == null || _dragCurrent == null)
            {
                return;
            }

            if (!TryGetGroundPoint(screenPosition, out _))
            {
                _dragStart = null;
                _dragCurrent = null;
                return;
            }

            var dragVector = _dragStart.Value - _dragCurrent.Value;
            var launchVelocity = new Vector3(
                Mathf.Clamp(dragVector.x * 1.4f, -3.8f, 3.8f),
                Mathf.Clamp(5.6f + dragVector.magnitude * 2.2f, 5.8f, 8.6f),
                Mathf.Clamp(-6.2f - Mathf.Abs(dragVector.z * 4.4f), -12.5f, -5.5f)
            );

            _ringScored = false;
            foreach (var animal in animals)
            {
                animal?.ResetForNextRing();
            }

            GameManager.Instance.BeginThrow();
            ringProjectile.Launch(launchVelocity, new Vector3(8.5f, 1.4f, 0f));

            if (_resolveRoutine != null)
            {
                StopCoroutine(_resolveRoutine);
            }

            _resolveRoutine = StartCoroutine(ResolveAfterDelay());
            _dragStart = null;
            _dragCurrent = null;
        }

        private IEnumerator ResolveAfterDelay()
        {
            yield return new WaitForSeconds(2.2f);
            HandleSettling();
            yield return new WaitForSeconds(0.9f);
            HandleStoppedMoving();
        }

        private void HandleSettling()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.MarkSettling();
            }
        }

        private void HandleStoppedMoving()
        {
            if (_resolveRoutine != null)
            {
                StopCoroutine(_resolveRoutine);
                _resolveRoutine = null;
            }

            if (GameManager.Instance != null)
            {
                GameManager.Instance.ResolveRing();
            }

            ResetRing();
        }

        private void ResetRing()
        {
            if (ringProjectile == null)
            {
                return;
            }

            ringProjectile.ResetProjectile(
                ringSpawnPosition,
                Quaternion.Euler(ringSpawnRotationEuler)
            );
        }

        public void ConfigureAnimals(AnimalTarget[] assignedAnimals)
        {
            animals = assignedAnimals;
        }

        private bool TryGetGroundPoint(Vector2 screenPosition, out Vector3 point)
        {
            var ray = gameplayCamera.ScreenPointToRay(screenPosition);
            if (_groundPlane.Raycast(ray, out var enter))
            {
                point = ray.GetPoint(enter);
                return true;
            }

            point = default;
            return false;
        }
    }
}
