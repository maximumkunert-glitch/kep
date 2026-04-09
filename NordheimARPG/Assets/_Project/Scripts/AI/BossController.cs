using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;

namespace Nordheim.AI
{
    /// <summary>
    /// Extends AIController with phase management, scripted mechanics, and enrage timer.
    /// Each boss has multiple phases triggered by health thresholds.
    /// </summary>
    public class BossController : AIController
    {
        [Header("Boss Settings")]
        [SerializeField] private string bossName;
        [SerializeField] private BossPhase[] phases;
        [SerializeField] private float enrageTime = 300f; // 5 minutes
        [SerializeField] private float enrageDamageMultiplier = 2f;

        [Header("Arena")]
        [SerializeField] private float arenaRadius = 20f;
        [SerializeField] private Transform arenaCenter;

        private int currentPhaseIndex;
        private float combatStartTime;
        private bool isEnraged;
        private bool combatStarted;

        public event System.Action<int> OnPhaseChanged; // phaseIndex
        public event System.Action OnEnraged;
        public event System.Action OnBossDefeated;

        public string BossName => bossName;
        public int CurrentPhase => currentPhaseIndex;
        public bool IsEnraged => isEnraged;
        public float CombatDuration => combatStarted ? Time.time - combatStartTime : 0;

        protected override void Start()
        {
            base.Start();
            currentPhaseIndex = 0;
        }

        protected override void Update()
        {
            if (stats.IsDead)
            {
                if (!combatStarted) return;
                OnBossDefeated?.Invoke();
                enabled = false;
                return;
            }

            base.Update();

            if (combatStarted)
            {
                CheckPhaseTransition();
                CheckEnrage();
            }
        }

        protected override void BuildBehaviorTree()
        {
            // Boss uses phase-based behavior instead of simple patrol
            base.BuildBehaviorTree();

            // Override: bosses don't patrol, they wait in their arena
        }

        private void CheckPhaseTransition()
        {
            if (phases == null || phases.Length == 0) return;

            for (int i = phases.Length - 1; i > currentPhaseIndex; i--)
            {
                if (stats.HealthPercent <= phases[i].HealthThreshold)
                {
                    TransitionToPhase(i);
                    break;
                }
            }
        }

        private void TransitionToPhase(int phaseIndex)
        {
            if (phaseIndex == currentPhaseIndex) return;

            Debug.Log($"[Boss] {bossName} entering Phase {phaseIndex + 1}!");

            currentPhaseIndex = phaseIndex;
            var phase = phases[phaseIndex];

            // Play transition animation
            var animator = GetComponentInChildren<Animator>();
            if (animator != null && !string.IsNullOrEmpty(phase.TransitionAnimation))
            {
                animator.SetTrigger(phase.TransitionAnimation);
            }

            // Apply phase modifiers
            if (phase.DamageMultiplier > 0)
            {
                // Increase boss damage in later phases
            }

            if (phase.SpeedMultiplier > 0)
            {
                agent.speed *= phase.SpeedMultiplier;
            }

            // Spawn adds if defined
            if (phase.SpawnAddPrefabs != null)
            {
                foreach (var addPrefab in phase.SpawnAddPrefabs)
                {
                    if (addPrefab == null) continue;
                    Vector3 spawnPos = transform.position + Random.insideUnitSphere * 5f;
                    spawnPos.y = transform.position.y;
                    Instantiate(addPrefab, spawnPos, Quaternion.identity);
                }
            }

            OnPhaseChanged?.Invoke(phaseIndex);
            GameEventBus.RaiseNotification($"{bossName} - Phase {phaseIndex + 1}!");
        }

        private void CheckEnrage()
        {
            if (isEnraged) return;
            if (CombatDuration >= enrageTime)
            {
                isEnraged = true;
                Debug.Log($"[Boss] {bossName} is ENRAGED!");

                // Boost damage significantly
                stats.PhysicalDamage.AddModifier(
                    new StatModifier(enrageDamageMultiplier - 1f, StatModifier.ModType.PercentMult, 0, this));

                OnEnraged?.Invoke();
                GameEventBus.RaiseNotification($"{bossName} ist RASEND!");
            }
        }

        public void StartCombat()
        {
            if (combatStarted) return;
            combatStarted = true;
            combatStartTime = Time.time;
            Debug.Log($"[Boss] Combat with {bossName} started!");
        }

        // Called when player enters boss arena
        private void OnTriggerEnter(Collider other)
        {
            if (other.CompareTag(GameConstants.Tags.Player))
            {
                StartCombat();
            }
        }
    }

    [System.Serializable]
    public class BossPhase
    {
        [Header("Trigger")]
        [Range(0f, 1f)]
        public float HealthThreshold = 0.66f; // phase activates when HP drops to this %

        [Header("Behavior")]
        public float DamageMultiplier = 1f;
        public float SpeedMultiplier = 1f;
        public string[] NewAbilityIds; // additional skills unlocked in this phase

        [Header("Visuals")]
        public string TransitionAnimation; // animator trigger name
        public GameObject PhaseVFXPrefab;

        [Header("Adds")]
        public GameObject[] SpawnAddPrefabs; // enemies to spawn during transition
    }
}
