using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Difficulty
{
    /// <summary>
    /// Monitors player performance and dynamically adjusts difficulty.
    /// Invisible to the player - the game just "feels right".
    /// Adjusts enemy stats, spawn density, affix chances, and loot quality.
    /// </summary>
    public class AdaptiveDifficultyManager : MonoBehaviour
    {
        public static AdaptiveDifficultyManager Instance { get; private set; }

        [Header("Current Multipliers")]
        [SerializeField] private float enemyHealthMultiplier = 1f;
        [SerializeField] private float enemyDamageMultiplier = 1f;
        [SerializeField] private float enemyDensityMultiplier = 1f;
        [SerializeField] private float lootQualityMultiplier = 1f;
        [SerializeField] private float experienceMultiplier = 1f;

        [Header("Tracking")]
        [SerializeField] private float playerDeathRate;
        [SerializeField] private float averageKillSpeed; // seconds per enemy
        [SerializeField] private float averageHealthPercent;
        [SerializeField] private int recentKills;
        [SerializeField] private int recentDeaths;

        private float evaluationTimer;
        private float killSpeedAccumulator;
        private int killSpeedSamples;
        private float healthAccumulator;
        private int healthSamples;

        public float EnemyHealthMultiplier => enemyHealthMultiplier;
        public float EnemyDamageMultiplier => enemyDamageMultiplier;
        public float EnemyDensityMultiplier => enemyDensityMultiplier;
        public float LootQualityMultiplier => lootQualityMultiplier;
        public float ExperienceMultiplier => experienceMultiplier;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        private void OnEnable()
        {
            GameEventBus.OnEntityKilled += HandleEntityKilled;
            GameEventBus.OnDamageDealt += HandleDamageDealt;
        }

        private void OnDisable()
        {
            GameEventBus.OnEntityKilled -= HandleEntityKilled;
            GameEventBus.OnDamageDealt -= HandleDamageDealt;
        }

        private void Update()
        {
            evaluationTimer += Time.deltaTime;
            if (evaluationTimer >= GameConstants.Difficulty.EvaluationInterval)
            {
                evaluationTimer = 0;
                EvaluateAndAdjust();
            }

            // Track player health
            var player = GameObject.FindGameObjectWithTag(GameConstants.Tags.Player);
            if (player != null)
            {
                var stats = player.GetComponent<Characters.CharacterStats>();
                if (stats != null)
                {
                    healthAccumulator += stats.HealthPercent;
                    healthSamples++;
                }
            }
        }

        private void HandleEntityKilled(GameObject killer, GameObject victim)
        {
            if (victim.CompareTag(GameConstants.Tags.Player))
            {
                recentDeaths++;
            }
            else if (killer.CompareTag(GameConstants.Tags.Player))
            {
                recentKills++;
            }
        }

        private void HandleDamageDealt(GameObject attacker, GameObject target, float amount)
        {
            // Track kill speed (time between kills for the player)
            if (attacker.CompareTag(GameConstants.Tags.Player) && target.CompareTag(GameConstants.Tags.Enemy))
            {
                var stats = target.GetComponent<Characters.CharacterStats>();
                if (stats != null && stats.IsDead)
                {
                    // This was a killing blow - record time
                    killSpeedAccumulator += evaluationTimer;
                    killSpeedSamples++;
                }
            }
        }

        private void EvaluateAndAdjust()
        {
            // Calculate metrics
            if (recentKills + recentDeaths > 0)
                playerDeathRate = (float)recentDeaths / (recentKills + recentDeaths);

            if (killSpeedSamples > 0)
                averageKillSpeed = killSpeedAccumulator / killSpeedSamples;

            if (healthSamples > 0)
                averageHealthPercent = healthAccumulator / healthSamples;

            float adjustment = GameConstants.Difficulty.AdjustmentRate;

            // Too many deaths -> make easier
            if (playerDeathRate > GameConstants.Difficulty.TargetDeathRate * 2)
            {
                AdjustDifficulty(-adjustment * 2);
            }
            else if (playerDeathRate > GameConstants.Difficulty.TargetDeathRate)
            {
                AdjustDifficulty(-adjustment);
            }
            // Killing too fast -> make harder
            else if (averageKillSpeed < GameConstants.Difficulty.TargetKillSpeed * 0.5f && recentKills > 5)
            {
                AdjustDifficulty(adjustment * 2);
            }
            else if (averageKillSpeed < GameConstants.Difficulty.TargetKillSpeed && recentKills > 5)
            {
                AdjustDifficulty(adjustment);
            }
            // Health always high -> make harder
            else if (averageHealthPercent > 0.9f && recentKills > 5)
            {
                AdjustDifficulty(adjustment);
            }

            // Reset tracking
            recentKills = 0;
            recentDeaths = 0;
            killSpeedAccumulator = 0;
            killSpeedSamples = 0;
            healthAccumulator = 0;
            healthSamples = 0;
        }

        private void AdjustDifficulty(float delta)
        {
            enemyHealthMultiplier = Mathf.Clamp(
                enemyHealthMultiplier + delta,
                GameConstants.Difficulty.MinMultiplier,
                GameConstants.Difficulty.MaxMultiplier);

            enemyDamageMultiplier = Mathf.Clamp(
                enemyDamageMultiplier + delta * 0.8f,
                GameConstants.Difficulty.MinMultiplier,
                GameConstants.Difficulty.MaxMultiplier);

            enemyDensityMultiplier = Mathf.Clamp(
                enemyDensityMultiplier + delta * 0.5f,
                GameConstants.Difficulty.MinMultiplier,
                GameConstants.Difficulty.MaxMultiplier * 0.5f);

            // Higher difficulty = better loot
            lootQualityMultiplier = 1f + (enemyHealthMultiplier - 1f) * 0.5f;
            experienceMultiplier = 1f + (enemyHealthMultiplier - 1f) * 0.3f;
        }

        /// <summary>
        /// Get a combined difficulty score for display (hidden from player, for debug).
        /// </summary>
        public float GetDifficultyScore()
        {
            return (enemyHealthMultiplier + enemyDamageMultiplier) * 0.5f;
        }

        public void ResetDifficulty()
        {
            enemyHealthMultiplier = 1f;
            enemyDamageMultiplier = 1f;
            enemyDensityMultiplier = 1f;
            lootQualityMultiplier = 1f;
            experienceMultiplier = 1f;
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
