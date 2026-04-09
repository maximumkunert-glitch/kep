using UnityEngine;
using Nordheim.Core;
using Nordheim.Combat;

namespace Nordheim.Characters
{
    /// <summary>
    /// Handles player attack input, basic attack chain, and skill activation requests.
    /// Bridges InputManager events to the combat system.
    /// </summary>
    [RequireComponent(typeof(CharacterStats))]
    [RequireComponent(typeof(HitboxManager))]
    public class PlayerCombat : MonoBehaviour
    {
        [Header("Basic Attack")]
        [SerializeField] private float basicAttackRange = 2.5f;
        [SerializeField] private float basicAttackArc = 90f;
        [SerializeField] private float basicAttackBaseDamage = 10f;
        [SerializeField] private int comboMaxHits = 3;
        [SerializeField] private float comboResetTime = 1.5f;

        [Header("Targeting")]
        [SerializeField] private float targetSearchRadius = 15f;
        [SerializeField] private LayerMask enemyLayers;

        private CharacterStats stats;
        private HitboxManager hitboxManager;
        private PlayerMovement movement;
        private Animator animator;

        // Attack state
        private float attackCooldown;
        private int comboIndex;
        private float comboTimer;
        private bool isAttacking;

        // Targeting
        private GameObject currentTarget;

        // Animation hashes
        private static readonly int AnimAttack = Animator.StringToHash("Attack");
        private static readonly int AnimComboIndex = Animator.StringToHash("ComboIndex");
        private static readonly int AnimAttackSpeed = Animator.StringToHash("AttackSpeed");

        public GameObject CurrentTarget => currentTarget;
        public bool IsAttacking => isAttacking;

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
            hitboxManager = GetComponent<HitboxManager>();
            movement = GetComponent<PlayerMovement>();
            animator = GetComponentInChildren<Animator>();
        }

        private void OnEnable()
        {
            if (InputManager.Instance != null)
            {
                InputManager.Instance.OnBasicAttack += HandleBasicAttack;
                InputManager.Instance.OnSecondaryClick += HandleSecondaryClick;
            }

            if (hitboxManager != null)
                hitboxManager.OnHitDetected += HandleHitDetected;
        }

        private void OnDisable()
        {
            if (InputManager.Instance != null)
            {
                InputManager.Instance.OnBasicAttack -= HandleBasicAttack;
                InputManager.Instance.OnSecondaryClick -= HandleSecondaryClick;
            }

            if (hitboxManager != null)
                hitboxManager.OnHitDetected -= HandleHitDetected;
        }

        private void Update()
        {
            // Cooldown
            if (attackCooldown > 0)
                attackCooldown -= Time.deltaTime;

            // Combo reset
            comboTimer -= Time.deltaTime;
            if (comboTimer <= 0)
                comboIndex = 0;
        }

        private void HandleBasicAttack()
        {
            if (attackCooldown > 0 || isAttacking) return;
            if (stats.IsDead) return;

            PerformBasicAttack();
        }

        private void HandleSecondaryClick(Vector3 worldPos)
        {
            if (stats.IsDead) return;

            // Try to find a target near the click
            var target = FindTargetNearPosition(worldPos);
            if (target != null)
            {
                SetTarget(target);
                PerformBasicAttack();
            }
        }

        private void PerformBasicAttack()
        {
            isAttacking = true;

            // Face towards target or mouse
            if (currentTarget != null)
                movement?.LookAt(currentTarget.transform.position);
            else if (InputManager.Instance != null)
                movement?.LookAt(InputManager.Instance.MouseWorldPosition);

            // Stop moving during attack
            movement?.StopMoving();

            // Set attack speed on animator
            float attackSpeed = Mathf.Min(stats.AttackSpeed.Value, GameConstants.Stats.MaxAttackSpeed);
            if (animator != null)
            {
                animator.SetFloat(AnimAttackSpeed, attackSpeed);
                animator.SetInteger(AnimComboIndex, comboIndex);
                animator.SetTrigger(AnimAttack);
            }

            // Cooldown based on attack speed
            attackCooldown = 1f / attackSpeed;

            // Advance combo
            comboIndex = (comboIndex + 1) % comboMaxHits;
            comboTimer = comboResetTime;

            // Hitbox check (in real implementation, this would be called from animation events)
            PerformHitCheck();
        }

        private void PerformHitCheck()
        {
            hitboxManager.StartSwing();

            var hits = hitboxManager.CheckMeleeHit(basicAttackRange, basicAttackArc);
            if (hits != null)
            {
                foreach (var hit in hits)
                {
                    // Calculate combo damage multiplier
                    float comboMultiplier = 1f + (comboIndex * 0.1f); // Each combo hit does 10% more

                    if (CombatManager.Instance != null)
                    {
                        CombatManager.Instance.ProcessDamage(
                            gameObject,
                            hit,
                            basicAttackBaseDamage + stats.Staerke.Value * 0.5f,
                            comboMultiplier,
                            GameConstants.DamageType.Physical);
                    }
                }
            }

            hitboxManager.EndSwing();
            isAttacking = false;
        }

        private void HandleHitDetected(GameObject target)
        {
            // Camera shake on hit
            var camera = FindAnyObjectByType<Nordheim.Camera.TopDownCamera>();
            if (camera != null)
                camera.Shake(0.1f, 0.1f);
        }

        public void SetTarget(GameObject target)
        {
            currentTarget = target;
        }

        public void ClearTarget()
        {
            currentTarget = null;
        }

        private GameObject FindTargetNearPosition(Vector3 position)
        {
            var colliders = Physics.OverlapSphere(position, 2f, enemyLayers);
            GameObject nearest = null;
            float nearestDist = float.MaxValue;

            foreach (var col in colliders)
            {
                var targetStats = col.GetComponent<CharacterStats>();
                if (targetStats == null || targetStats.IsDead) continue;

                float dist = Vector3.Distance(position, col.transform.position);
                if (dist < nearestDist)
                {
                    nearestDist = dist;
                    nearest = col.gameObject;
                }
            }

            return nearest;
        }

        public GameObject FindNearestEnemy()
        {
            var colliders = Physics.OverlapSphere(transform.position, targetSearchRadius, enemyLayers);
            GameObject nearest = null;
            float nearestDist = float.MaxValue;

            foreach (var col in colliders)
            {
                var targetStats = col.GetComponent<CharacterStats>();
                if (targetStats == null || targetStats.IsDead) continue;

                float dist = Vector3.Distance(transform.position, col.transform.position);
                if (dist < nearestDist)
                {
                    nearestDist = dist;
                    nearest = col.gameObject;
                }
            }

            return nearest;
        }

        // Called by animation events
        public void OnAttackAnimationStart() => isAttacking = true;
        public void OnAttackAnimationEnd() => isAttacking = false;
        public void OnAttackHitFrame() => PerformHitCheck();
    }
}
