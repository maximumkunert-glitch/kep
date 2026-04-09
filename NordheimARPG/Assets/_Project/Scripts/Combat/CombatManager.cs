using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;

namespace Nordheim.Combat
{
    /// <summary>
    /// Mediates combat interactions: validates hits, calls DamageCalculator,
    /// dispatches damage to targets, triggers VFX/SFX, and raises events.
    /// </summary>
    public class CombatManager : MonoBehaviour
    {
        public static CombatManager Instance { get; private set; }

        [Header("VFX")]
        [SerializeField] private string damageNumberPoolId = "DamageNumbers";
        [SerializeField] private string hitEffectPoolId = "HitEffects";

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        /// <summary>
        /// Process a damage event between two entities.
        /// This is the main entry point for all combat damage.
        /// </summary>
        public DamageResult ProcessDamage(
            GameObject attacker,
            GameObject target,
            float baseDamage,
            float skillMultiplier,
            GameConstants.DamageType damageType,
            bool forceCrit = false)
        {
            var attackerStats = attacker.GetComponent<CharacterStats>();
            var targetStats = target.GetComponent<CharacterStats>();

            if (attackerStats == null || targetStats == null)
            {
                Debug.LogWarning("[CombatManager] Missing CharacterStats on attacker or target.");
                return default;
            }

            if (targetStats.IsDead) return default;

            // Calculate damage
            var ctx = new DamageContext
            {
                BaseDamage = baseDamage,
                SkillMultiplier = skillMultiplier,
                DamageType = damageType,
                IncreasedDamagePercent = 0f,
                CriticalChance = attackerStats.CriticalChance.Value,
                CriticalMultiplier = attackerStats.CriticalMultiplier.Value,
                ForceCrit = forceCrit,
                TargetArmor = targetStats.Armor.Value,
                TargetResistance = targetStats.GetResistance(damageType),
                TargetBlockChance = targetStats.BlockChance.Value,
                TargetBlockReduction = 0.5f
            };

            var result = DamageCalculator.Calculate(ctx);

            // Apply damage
            targetStats.TakeDamage(result.FinalDamage);

            // Raise events
            GameEventBus.RaiseDamageDealt(attacker, target, result.FinalDamage);

            // Check for kill
            if (targetStats.IsDead)
            {
                GameEventBus.RaiseEntityKilled(attacker, target);
            }

            // Spawn damage number
            SpawnDamageNumber(target.transform.position, result);

            // Spawn hit effect
            SpawnHitEffect(target.transform.position, damageType);

            return result;
        }

        /// <summary>
        /// Process AoE damage to all entities in a radius.
        /// </summary>
        public void ProcessAoEDamage(
            GameObject attacker,
            Vector3 center,
            float radius,
            float baseDamage,
            float skillMultiplier,
            GameConstants.DamageType damageType,
            LayerMask targetMask)
        {
            var colliders = Physics.OverlapSphere(center, radius, targetMask);

            foreach (var col in colliders)
            {
                if (col.gameObject == attacker) continue;

                ProcessDamage(attacker, col.gameObject, baseDamage, skillMultiplier, damageType);
            }
        }

        private void SpawnDamageNumber(Vector3 position, DamageResult result)
        {
            if (ObjectPoolManager.Instance == null) return;

            var dmgNum = ObjectPoolManager.Instance.Spawn(
                damageNumberPoolId,
                position + Vector3.up * 2f,
                Quaternion.identity);

            if (dmgNum != null)
            {
                // Configure the damage number display
                var display = dmgNum.GetComponent<DamageNumberDisplay>();
                if (display != null)
                {
                    display.Show(result.FinalDamage, result.IsCritical, result.IsBlocked, result.DamageType);
                }

                ObjectPoolManager.Instance.DespawnAfterDelay(damageNumberPoolId, dmgNum, 1.5f);
            }
        }

        private void SpawnHitEffect(Vector3 position, GameConstants.DamageType damageType)
        {
            if (ObjectPoolManager.Instance == null) return;

            var effect = ObjectPoolManager.Instance.Spawn(
                hitEffectPoolId,
                position + Vector3.up,
                Quaternion.identity);

            if (effect != null)
            {
                ObjectPoolManager.Instance.DespawnAfterDelay(hitEffectPoolId, effect, 2f);
            }
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }

    /// <summary>
    /// Component for floating damage number display. Attach to damage number prefab.
    /// </summary>
    public class DamageNumberDisplay : MonoBehaviour
    {
        [SerializeField] private float floatSpeed = 1f;
        [SerializeField] private float fadeSpeed = 1f;

        private TextMesh textMesh; // Replace with TMPro in production
        private float alpha = 1f;

        private void Awake()
        {
            textMesh = GetComponentInChildren<TextMesh>();
        }

        public void Show(float damage, bool isCrit, bool isBlocked, GameConstants.DamageType damageType)
        {
            if (textMesh == null) return;

            alpha = 1f;
            string text = Mathf.RoundToInt(damage).ToString();

            if (isCrit) text = $"KRIT! {text}";
            if (isBlocked) text = $"(Block) {text}";

            textMesh.text = text;
            textMesh.color = GetDamageColor(damageType, isCrit);
            textMesh.fontSize = isCrit ? 48 : 36;
        }

        private void Update()
        {
            transform.position += Vector3.up * floatSpeed * Time.deltaTime;
            alpha -= fadeSpeed * Time.deltaTime;

            if (textMesh != null)
            {
                var color = textMesh.color;
                color.a = alpha;
                textMesh.color = color;
            }
        }

        private Color GetDamageColor(GameConstants.DamageType type, bool isCrit)
        {
            Color baseColor = type switch
            {
                GameConstants.DamageType.Physical => Color.white,
                GameConstants.DamageType.Fire => new Color(1f, 0.4f, 0.1f),
                GameConstants.DamageType.Ice => new Color(0.3f, 0.7f, 1f),
                GameConstants.DamageType.Lightning => new Color(1f, 1f, 0.3f),
                GameConstants.DamageType.Poison => new Color(0.3f, 1f, 0.3f),
                GameConstants.DamageType.Void => new Color(0.6f, 0.2f, 0.8f),
                _ => Color.white
            };

            if (isCrit) baseColor = Color.Lerp(baseColor, Color.yellow, 0.3f);
            return baseColor;
        }
    }
}
