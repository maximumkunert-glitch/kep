using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;

namespace Nordheim.Combat
{
    /// <summary>
    /// Pooled projectile: movement, collision, piercing/chaining/splitting.
    /// Spawned by SkillController, returned to pool on hit or timeout.
    /// </summary>
    public class ProjectileController : MonoBehaviour
    {
        [Header("Movement")]
        [SerializeField] private float speed = 15f;
        [SerializeField] private float lifetime = 5f;
        [SerializeField] private bool homing;
        [SerializeField] private float homingStrength = 5f;

        [Header("Collision")]
        [SerializeField] private float hitRadius = 0.3f;
        [SerializeField] private LayerMask hitLayers;

        [Header("Behavior")]
        [SerializeField] private int pierceCount; // 0 = no pierce
        [SerializeField] private int chainCount; // 0 = no chain
        [SerializeField] private float chainRange = 8f;
        [SerializeField] private int splitCount; // 0 = no split
        [SerializeField] private float splitAngle = 30f;

        // Runtime
        private GameObject owner;
        private float baseDamage;
        private float skillMultiplier;
        private GameConstants.DamageType damageType;
        private string poolId;
        private float timer;
        private int currentPierces;
        private int currentChains;
        private Transform homingTarget;
        private Vector3 direction;
        private readonly HashSet<GameObject> hitTargets = new HashSet<GameObject>();

        public void Initialize(
            GameObject owner,
            Vector3 direction,
            float baseDamage,
            float skillMultiplier,
            GameConstants.DamageType damageType,
            string poolId)
        {
            this.owner = owner;
            this.direction = direction.normalized;
            this.baseDamage = baseDamage;
            this.skillMultiplier = skillMultiplier;
            this.damageType = damageType;
            this.poolId = poolId;
            timer = 0;
            currentPierces = 0;
            currentChains = 0;
            hitTargets.Clear();
            homingTarget = null;
        }

        public void SetOverrides(int pierce = -1, int chain = -1, float speedMult = 1f)
        {
            if (pierce >= 0) pierceCount = pierce;
            if (chain >= 0) chainCount = chain;
            speed *= speedMult;
        }

        private void Update()
        {
            timer += Time.deltaTime;
            if (timer >= lifetime)
            {
                ReturnToPool();
                return;
            }

            // Homing
            if (homing && homingTarget != null)
            {
                Vector3 toTarget = (homingTarget.position - transform.position).normalized;
                direction = Vector3.Slerp(direction, toTarget, homingStrength * Time.deltaTime);
            }

            // Move
            transform.position += direction * speed * Time.deltaTime;
            if (direction.sqrMagnitude > 0.01f)
                transform.rotation = Quaternion.LookRotation(direction);

            // Check collision
            CheckCollision();
        }

        private void CheckCollision()
        {
            var colliders = Physics.OverlapSphere(transform.position, hitRadius, hitLayers);

            foreach (var col in colliders)
            {
                if (col.gameObject == owner) continue;
                if (hitTargets.Contains(col.gameObject)) continue;

                hitTargets.Add(col.gameObject);
                OnHit(col.gameObject);

                // Pierce check
                if (currentPierces < pierceCount)
                {
                    currentPierces++;
                    continue; // Keep going
                }

                // Chain check
                if (currentChains < chainCount)
                {
                    ChainToNextTarget(col.transform.position);
                    return;
                }

                // Split check
                if (splitCount > 0)
                {
                    SpawnSplitProjectiles();
                }

                ReturnToPool();
                return;
            }
        }

        private void OnHit(GameObject target)
        {
            if (CombatManager.Instance != null)
            {
                CombatManager.Instance.ProcessDamage(
                    owner, target, baseDamage, skillMultiplier, damageType);
            }
        }

        private void ChainToNextTarget(Vector3 fromPosition)
        {
            currentChains++;
            var colliders = Physics.OverlapSphere(fromPosition, chainRange, hitLayers);

            Transform nearest = null;
            float nearestDist = float.MaxValue;

            foreach (var col in colliders)
            {
                if (col.gameObject == owner) continue;
                if (hitTargets.Contains(col.gameObject)) continue;

                float dist = Vector3.Distance(fromPosition, col.transform.position);
                if (dist < nearestDist)
                {
                    nearestDist = dist;
                    nearest = col.transform;
                }
            }

            if (nearest != null)
            {
                direction = (nearest.position - transform.position).normalized;
                homingTarget = nearest;
            }
            else
            {
                ReturnToPool();
            }
        }

        private void SpawnSplitProjectiles()
        {
            if (ObjectPoolManager.Instance == null) return;

            for (int i = 0; i < splitCount; i++)
            {
                float angle = splitAngle * (i - (splitCount - 1) * 0.5f);
                Vector3 splitDir = Quaternion.Euler(0, angle, 0) * direction;

                var splitProj = ObjectPoolManager.Instance.Spawn(poolId, transform.position, Quaternion.LookRotation(splitDir));
                if (splitProj != null)
                {
                    var ctrl = splitProj.GetComponent<ProjectileController>();
                    if (ctrl != null)
                    {
                        ctrl.Initialize(owner, splitDir, baseDamage * 0.5f, skillMultiplier, damageType, poolId);
                        ctrl.splitCount = 0; // No recursive splitting
                        ctrl.pierceCount = 0;
                        ctrl.chainCount = 0;
                    }
                }
            }
        }

        private void ReturnToPool()
        {
            if (ObjectPoolManager.Instance != null)
                ObjectPoolManager.Instance.Despawn(poolId, gameObject);
            else
                gameObject.SetActive(false);
        }
    }
}
