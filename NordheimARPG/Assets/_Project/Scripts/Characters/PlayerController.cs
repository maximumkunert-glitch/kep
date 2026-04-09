using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Characters
{
    /// <summary>
    /// Top-level player orchestrator. Owns references to all player subsystems.
    /// Acts as the central coordinator for the player entity.
    /// </summary>
    [RequireComponent(typeof(CharacterStats))]
    [RequireComponent(typeof(PlayerMovement))]
    public class PlayerController : MonoBehaviour
    {
        [Header("Components")]
        public CharacterStats Stats { get; private set; }
        public PlayerMovement Movement { get; private set; }
        public PlayerCombat Combat { get; private set; }

        [Header("Class")]
        [SerializeField] private GameConstants.CharacterClass playerClass;

        public GameConstants.CharacterClass PlayerClass => playerClass;
        public bool IsAlive => !Stats.IsDead;

        private void Awake()
        {
            Stats = GetComponent<CharacterStats>();
            Movement = GetComponent<PlayerMovement>();
            Combat = GetComponent<PlayerCombat>();
        }

        private void OnEnable()
        {
            if (Stats != null)
            {
                Stats.OnHealthChanged += HandleHealthChanged;
                Stats.OnLevelUp += HandleLevelUp;
            }

            GameEventBus.OnGameStateChanged += HandleGameStateChanged;
        }

        private void OnDisable()
        {
            if (Stats != null)
            {
                Stats.OnHealthChanged -= HandleHealthChanged;
                Stats.OnLevelUp -= HandleLevelUp;
            }

            GameEventBus.OnGameStateChanged -= HandleGameStateChanged;
        }

        private void HandleHealthChanged()
        {
            if (Stats.IsDead)
            {
                OnPlayerDeath();
            }
        }

        private void HandleLevelUp(int newLevel)
        {
            Debug.Log($"[Player] Level Up! Now level {newLevel}");
            GameEventBus.RaiseNotification($"Level {newLevel} erreicht!");
        }

        private void HandleGameStateChanged(GameState oldState, GameState newState)
        {
            bool canAct = newState == GameState.InGame;

            if (Movement != null) Movement.enabled = canAct;
            if (Combat != null) Combat.enabled = canAct;
        }

        private void OnPlayerDeath()
        {
            Debug.Log("[Player] Player has died!");
            if (Movement != null) Movement.enabled = false;
            if (Combat != null) Combat.enabled = false;
            // Death screen / respawn handled by GameManager
        }

        public void Respawn(Vector3 position, float healthPercent = 1f)
        {
            transform.position = position;
            Stats.Resurrect(healthPercent);

            if (Movement != null) Movement.enabled = true;
            if (Combat != null) Combat.enabled = true;
        }

        public void Initialize(GameConstants.CharacterClass selectedClass)
        {
            playerClass = selectedClass;
            Debug.Log($"[Player] Initialized as {selectedClass}");
        }
    }
}
