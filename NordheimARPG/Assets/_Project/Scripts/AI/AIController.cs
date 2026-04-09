using UnityEngine;
using UnityEngine.AI;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Combat;

namespace Nordheim.AI
{
    /// <summary>
    /// Base enemy AI controller. Runs a behavior tree, manages blackboard, sensor integration.
    /// Attached to every enemy entity.
    /// </summary>
    [RequireComponent(typeof(CharacterStats))]
    [RequireComponent(typeof(NavMeshAgent))]
    public class AIController : MonoBehaviour
    {
        [Header("Detection")]
        [SerializeField] private float detectionRange = 12f;
        [SerializeField] private float attackRange = 2f;
        [SerializeField] private float chaseRange = 20f;
        [SerializeField] private LayerMask playerLayers;

        [Header("Combat")]
        [SerializeField] private float attackDamage = 10f;
        [SerializeField] private float attackCooldown = 1.5f;
        [SerializeField] private float attackArc = 90f;
        [SerializeField] private GameConstants.DamageType damageType = GameConstants.DamageType.Physical;

        [Header("Behavior")]
        [SerializeField] private float patrolRadius = 10f;
        [SerializeField] private float idleWaitTime = 3f;

        protected CharacterStats stats;
        protected NavMeshAgent agent;
        protected Animator animator;
        protected HitboxManager hitboxManager;
        protected BehaviorTree behaviorTree;

        // State
        private float lastAttackTime;
        private Vector3 spawnPosition;

        // Animation
        private static readonly int AnimSpeed = Animator.StringToHash("Speed");
        private static readonly int AnimAttack = Animator.StringToHash("Attack");
        private static readonly int AnimDeath = Animator.StringToHash("Death");
        private static readonly int AnimHit = Animator.StringToHash("Hit");

        protected virtual void Awake()
        {
            stats = GetComponent<CharacterStats>();
            agent = GetComponent<NavMeshAgent>();
            animator = GetComponentInChildren<Animator>();
            hitboxManager = GetComponent<HitboxManager>();
            spawnPosition = transform.position;
        }

        protected virtual void Start()
        {
            BuildBehaviorTree();
        }

        protected virtual void Update()
        {
            if (stats.IsDead) return;

            behaviorTree?.Tick();
            UpdateAnimation();
        }

        protected virtual void BuildBehaviorTree()
        {
            var bb = new Blackboard();
            bb.Set("self", gameObject);
            bb.Set("spawnPos", spawnPosition);

            var root = new Selector(
                // Dead check
                new ConditionalDecorator(
                    b => stats.IsDead,
                    new ActionNode(b => { OnDeath(); return NodeStatus.Success; })
                ),

                // Combat sequence: detect -> chase -> attack
                new Sequence(
                    new ActionNode(b => DetectPlayer(b)),
                    new Selector(
                        // In attack range -> attack
                        new Sequence(
                            new ConditionNode(b => IsInAttackRange(b)),
                            new ActionNode(b => Attack(b))
                        ),
                        // Not in range -> chase
                        new ActionNode(b => ChaseTarget(b))
                    )
                ),

                // Patrol / idle
                new Selector(
                    new ActionNode(b => Patrol(b)),
                    new ActionNode(b => Idle(b))
                )
            );

            behaviorTree = new BehaviorTree(root);
            behaviorTree.Blackboard.Set("self", gameObject);
            behaviorTree.Blackboard.Set("spawnPos", spawnPosition);
        }

        // === BEHAVIOR TREE ACTIONS ===

        protected NodeStatus DetectPlayer(Blackboard bb)
        {
            var colliders = Physics.OverlapSphere(transform.position, detectionRange, playerLayers);
            Transform nearest = null;
            float nearestDist = float.MaxValue;

            foreach (var col in colliders)
            {
                var targetStats = col.GetComponent<CharacterStats>();
                if (targetStats == null || targetStats.IsDead) continue;

                float dist = Vector3.Distance(transform.position, col.transform.position);
                if (dist < nearestDist)
                {
                    nearestDist = dist;
                    nearest = col.transform;
                }
            }

            if (nearest != null)
            {
                behaviorTree.Blackboard.Set("target", nearest);
                return NodeStatus.Success;
            }

            behaviorTree.Blackboard.Remove("target");
            return NodeStatus.Failure;
        }

        protected bool IsInAttackRange(Blackboard bb)
        {
            var target = behaviorTree.Blackboard.Get<Transform>("target");
            if (target == null) return false;
            return Vector3.Distance(transform.position, target.position) <= attackRange;
        }

        protected NodeStatus Attack(Blackboard bb)
        {
            var target = behaviorTree.Blackboard.Get<Transform>("target");
            if (target == null) return NodeStatus.Failure;

            // Face target
            Vector3 dir = (target.position - transform.position).normalized;
            dir.y = 0;
            if (dir.sqrMagnitude > 0.01f)
                transform.rotation = Quaternion.LookRotation(dir);

            agent.isStopped = true;

            // Cooldown check
            if (Time.time - lastAttackTime < attackCooldown)
                return NodeStatus.Running;

            lastAttackTime = Time.time;

            // Trigger attack
            animator?.SetTrigger(AnimAttack);

            // Deal damage
            if (CombatManager.Instance != null)
            {
                CombatManager.Instance.ProcessDamage(
                    gameObject, target.gameObject,
                    attackDamage, 1f, damageType);
            }

            return NodeStatus.Success;
        }

        protected NodeStatus ChaseTarget(Blackboard bb)
        {
            var target = behaviorTree.Blackboard.Get<Transform>("target");
            if (target == null) return NodeStatus.Failure;

            float dist = Vector3.Distance(transform.position, target.position);
            if (dist > chaseRange)
            {
                behaviorTree.Blackboard.Remove("target");
                return NodeStatus.Failure;
            }

            agent.isStopped = false;
            agent.SetDestination(target.position);
            return NodeStatus.Running;
        }

        protected NodeStatus Patrol(Blackboard bb)
        {
            if (!behaviorTree.Blackboard.Has("patrolTarget"))
            {
                Vector3 randomPoint = spawnPosition + Random.insideUnitSphere * patrolRadius;
                randomPoint.y = spawnPosition.y;

                if (NavMesh.SamplePosition(randomPoint, out var hit, patrolRadius, NavMesh.AllAreas))
                {
                    behaviorTree.Blackboard.Set("patrolTarget", hit.position);
                }
                else
                {
                    return NodeStatus.Failure;
                }
            }

            var patrolTarget = behaviorTree.Blackboard.Get<Vector3>("patrolTarget");
            agent.isStopped = false;
            agent.SetDestination(patrolTarget);

            if (!agent.pathPending && agent.remainingDistance < 0.5f)
            {
                behaviorTree.Blackboard.Remove("patrolTarget");
                return NodeStatus.Success;
            }

            return NodeStatus.Running;
        }

        protected NodeStatus Idle(Blackboard bb)
        {
            agent.isStopped = true;
            return NodeStatus.Running;
        }

        protected void OnDeath()
        {
            agent.isStopped = true;
            agent.enabled = false;
            animator?.SetTrigger(AnimDeath);
            enabled = false;
        }

        private void UpdateAnimation()
        {
            if (animator == null) return;
            float speed = agent.velocity.magnitude / Mathf.Max(agent.speed, 0.01f);
            animator.SetFloat(AnimSpeed, speed);
        }

        public void OnTakeDamage(GameObject attacker)
        {
            animator?.SetTrigger(AnimHit);

            // Aggro: immediately target attacker
            if (attacker != null)
            {
                behaviorTree?.Blackboard.Set("target", attacker.transform);
            }
        }

        private void OnDrawGizmosSelected()
        {
            Gizmos.color = Color.yellow;
            Gizmos.DrawWireSphere(transform.position, detectionRange);
            Gizmos.color = Color.red;
            Gizmos.DrawWireSphere(transform.position, attackRange);
            Gizmos.color = Color.blue;
            Gizmos.DrawWireSphere(Application.isPlaying ? spawnPosition : transform.position, patrolRadius);
        }
    }
}
