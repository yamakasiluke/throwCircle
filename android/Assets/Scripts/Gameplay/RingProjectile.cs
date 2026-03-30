using System;
using UnityEngine;

namespace CozyAnimalRingToss.Gameplay
{
    [RequireComponent(typeof(Rigidbody))]
    public sealed class RingProjectile : MonoBehaviour
    {
        [SerializeField] private float groundDragMultiplier = 0.982f;
        [SerializeField] private float nearGroundY = 0.34f;
        [SerializeField] private float sleepingVelocityThreshold = 0.5f;

        private Rigidbody _rigidbody;
        private bool _isLive;

        public event Action StartedSettling;
        public event Action StoppedMoving;

        public Rigidbody Body => _rigidbody;
        public bool IsLive => _isLive;

        private void Awake()
        {
            _rigidbody = GetComponent<Rigidbody>();
        }

        public void ResetProjectile(Vector3 position, Quaternion rotation)
        {
            _rigidbody.position = position;
            _rigidbody.rotation = rotation;
            _rigidbody.velocity = Vector3.zero;
            _rigidbody.angularVelocity = Vector3.zero;
            _isLive = false;
        }

        public void Launch(Vector3 velocity, Vector3 angularVelocity)
        {
            _isLive = true;
            _rigidbody.velocity = velocity;
            _rigidbody.angularVelocity = angularVelocity;
        }

        private void FixedUpdate()
        {
            if (!_isLive)
            {
                return;
            }

            if (_rigidbody.position.y < nearGroundY)
            {
                var velocity = _rigidbody.velocity;
                velocity.x *= groundDragMultiplier;
                velocity.z *= groundDragMultiplier;
                _rigidbody.velocity = velocity;
                _rigidbody.angularVelocity = new Vector3(2.2f, 0f, 0f);
            }

            if (_rigidbody.velocity.magnitude < sleepingVelocityThreshold)
            {
                _isLive = false;
                StartedSettling?.Invoke();
                StoppedMoving?.Invoke();
            }
        }
    }
}
