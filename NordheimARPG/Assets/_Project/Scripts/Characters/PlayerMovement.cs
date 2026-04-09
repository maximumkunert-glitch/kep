using UnityEngine;
using UnityEngine.AI;
using Nordheim.Core;

namespace Nordheim.Characters
{
    /// <summary>
    /// Player movement supporting both click-to-move (Diablo-style) and WASD direct control.
    /// Uses NavMeshAgent for pathfinding.
    /// </summary>
    [RequireComponent(typeof(NavMeshAgent))]
    [RequireComponent(typeof(CharacterStats))]
    public class PlayerMovement : MonoBehaviour
    {
        [Header("Settings")]
        [SerializeField] private float rotationSpeed = 10f;
        [SerializeField] private float stoppingDistance = 0.2f;
        [SerializeField] private float clickMoveStoppingDistance = 0.3f;

        private NavMeshAgent agent;
        private CharacterStats stats;
        private Animator animator;

        private Vector3 targetPosition;
        private bool isMovingToTarget;

        // Animation hashes
        private static readonly int AnimSpeed = Animator.StringToHash("Speed");
        private static readonly int AnimIsMoving = Animator.StringToHash("IsMoving");

        public bool IsMoving => agent.velocity.sqrMagnitude > 0.01f;
        public Vector3 Velocity => agent.velocity;

        private void Awake()
        {
            agent = GetComponent<NavMeshAgent>();
            stats = GetComponent<CharacterStats>();
            animator = GetComponentInChildren<Animator>();
        }

        private void Start()
        {
            agent.stoppingDistance = stoppingDistance;
            UpdateSpeed();
        }

        private void OnEnable()
        {
            if (InputManager.Instance != null)
            {
                InputManager.Instance.OnPrimaryClick += HandleClickToMove;
                InputManager.Instance.OnMoveInput += HandleDirectMove;
            }

            if (stats != null)
                stats.OnStatsChanged += UpdateSpeed;
        }

        private void OnDisable()
        {
            if (InputManager.Instance != null)
            {
                InputManager.Instance.OnPrimaryClick -= HandleClickToMove;
                InputManager.Instance.OnMoveInput -= HandleDirectMove;
            }

            if (stats != null)
                stats.OnStatsChanged -= UpdateSpeed;

            StopMoving();
        }

        private void Update()
        {
            UpdateAnimation();

            // Check if we've reached click-to-move destination
            if (isMovingToTarget && !agent.pathPending && agent.remainingDistance <= clickMoveStoppingDistance)
            {
                isMovingToTarget = false;
            }
        }

        private void HandleClickToMove(Vector3 worldPosition)
        {
            if (!InputManager.Instance.UseClickToMove) return;

            MoveToPosition(worldPosition);
        }

        private void HandleDirectMove(Vector2 input)
        {
            if (input.sqrMagnitude < 0.01f) return;

            // Cancel any click-to-move navigation
            isMovingToTarget = false;

            // Convert input to world direction (relative to camera)
            var camForward = Camera.main.transform.forward;
            var camRight = Camera.main.transform.right;
            camForward.y = 0;
            camRight.y = 0;
            camForward.Normalize();
            camRight.Normalize();

            Vector3 moveDirection = (camForward * input.y + camRight * input.x).normalized;

            // Move using NavMeshAgent velocity
            agent.isStopped = false;
            agent.ResetPath();
            agent.velocity = moveDirection * stats.MovementSpeed.Value;

            // Rotate towards movement direction
            if (moveDirection.sqrMagnitude > 0.01f)
            {
                Quaternion targetRotation = Quaternion.LookRotation(moveDirection);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, rotationSpeed * Time.deltaTime);
            }
        }

        public void MoveToPosition(Vector3 position)
        {
            agent.isStopped = false;
            agent.stoppingDistance = clickMoveStoppingDistance;
            agent.SetDestination(position);
            targetPosition = position;
            isMovingToTarget = true;
        }

        public void StopMoving()
        {
            if (agent.isOnNavMesh)
            {
                agent.isStopped = true;
                agent.ResetPath();
            }
            isMovingToTarget = false;
        }

        public void LookAt(Vector3 position)
        {
            Vector3 direction = (position - transform.position).normalized;
            direction.y = 0;
            if (direction.sqrMagnitude > 0.01f)
            {
                transform.rotation = Quaternion.LookRotation(direction);
            }
        }

        public void LookAtSmooth(Vector3 position)
        {
            Vector3 direction = (position - transform.position).normalized;
            direction.y = 0;
            if (direction.sqrMagnitude > 0.01f)
            {
                Quaternion targetRotation = Quaternion.LookRotation(direction);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, rotationSpeed * Time.deltaTime);
            }
        }

        private void UpdateSpeed()
        {
            if (agent != null && stats != null)
            {
                float speed = Mathf.Min(stats.MovementSpeed.Value, GameConstants.Stats.MaxMovementSpeed);
                agent.speed = speed;
            }
        }

        private void UpdateAnimation()
        {
            if (animator == null) return;

            float speed = agent.velocity.magnitude / agent.speed;
            animator.SetFloat(AnimSpeed, speed);
            animator.SetBool(AnimIsMoving, IsMoving);
        }

        public void Teleport(Vector3 position)
        {
            agent.Warp(position);
            isMovingToTarget = false;
        }
    }
}
