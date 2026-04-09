using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Data;
using Nordheim.Combat;

namespace Nordheim.Skills
{
    /// <summary>
    /// Runtime skill instance: tracks rank, equipped runes, computed stats, cooldown.
    /// </summary>
    [System.Serializable]
    public class PlayerSkillInstance
    {
        public SkillDefinition Definition;
        public int CurrentRank = 1;
        public string[] EquippedRuneIds; // rune IDs in each slot
        public int[] EquippedRuneLevels;
        public float CooldownTimer;
        public bool IsOnCooldown => CooldownTimer > 0;

        public PlayerSkillInstance(SkillDefinition def)
        {
            Definition = def;
            CurrentRank = 1;
            EquippedRuneIds = new string[def.RuneSlots];
            EquippedRuneLevels = new int[def.RuneSlots];
        }

        public float GetEffectiveCooldown(float cooldownReduction)
        {
            float baseCooldown = Definition.GetCooldown(CurrentRank);
            return baseCooldown * (1f - Mathf.Min(cooldownReduction, 0.75f));
        }
    }

    /// <summary>
    /// Manages the skill bar (6 active skills + passives).
    /// Handles cooldowns, mana costs, and skill execution dispatch.
    /// </summary>
    public class SkillController : MonoBehaviour
    {
        public const int MAX_SKILL_SLOTS = 6;

        [Header("Skill Slots")]
        [SerializeField] private PlayerSkillInstance[] activeSkills = new PlayerSkillInstance[MAX_SKILL_SLOTS];

        private CharacterStats stats;
        private PlayerMovement movement;
        private HitboxManager hitboxManager;
        private readonly List<PlayerSkillInstance> allLearnedSkills = new List<PlayerSkillInstance>();

        public event Action<int, PlayerSkillInstance> OnSkillSlotChanged; // slotIndex, skill
        public event Action<int> OnSkillUsed; // slotIndex
        public event Action<int, float> OnCooldownUpdated; // slotIndex, remainingPercent

        public PlayerSkillInstance[] ActiveSkills => activeSkills;

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
            movement = GetComponent<PlayerMovement>();
            hitboxManager = GetComponent<HitboxManager>();
        }

        private void OnEnable()
        {
            if (InputManager.Instance != null)
                InputManager.Instance.OnSkillActivated += HandleSkillInput;
        }

        private void OnDisable()
        {
            if (InputManager.Instance != null)
                InputManager.Instance.OnSkillActivated -= HandleSkillInput;
        }

        private void Update()
        {
            // Update cooldowns
            for (int i = 0; i < MAX_SKILL_SLOTS; i++)
            {
                if (activeSkills[i] == null) continue;
                if (activeSkills[i].CooldownTimer > 0)
                {
                    activeSkills[i].CooldownTimer -= Time.deltaTime;
                    float maxCd = activeSkills[i].GetEffectiveCooldown(stats.CooldownReduction.Value);
                    float percent = activeSkills[i].CooldownTimer / maxCd;
                    OnCooldownUpdated?.Invoke(i, percent);
                }
            }
        }

        private void HandleSkillInput(int slotIndex)
        {
            if (slotIndex < 0 || slotIndex >= MAX_SKILL_SLOTS) return;
            UseSkill(slotIndex);
        }

        public bool UseSkill(int slotIndex)
        {
            var skill = activeSkills[slotIndex];
            if (skill == null) return false;
            if (skill.IsOnCooldown) return false;
            if (stats.IsDead) return false;

            float manaCost = skill.Definition.GetManaCost(skill.CurrentRank);
            if (!stats.SpendMana(manaCost)) return false;

            // Execute skill
            ExecuteSkill(skill);

            // Set cooldown
            skill.CooldownTimer = skill.GetEffectiveCooldown(stats.CooldownReduction.Value);

            // Events
            OnSkillUsed?.Invoke(slotIndex);
            GameEventBus.RaiseSkillUsed(gameObject, skill.Definition.SkillId);

            return true;
        }

        private void ExecuteSkill(PlayerSkillInstance skill)
        {
            var def = skill.Definition;

            // Face toward target/mouse
            if (InputManager.Instance != null)
                movement?.LookAt(InputManager.Instance.MouseWorldPosition);

            movement?.StopMoving();

            float damageMultiplier = def.GetDamageMultiplier(skill.CurrentRank);

            switch (def.TargetingType)
            {
                case GameConstants.TargetingType.Projectile:
                    SpawnProjectile(skill, damageMultiplier);
                    break;

                case GameConstants.TargetingType.AoECircle:
                    ExecuteAoE(skill, damageMultiplier);
                    break;

                case GameConstants.TargetingType.AoECone:
                    ExecuteCone(skill, damageMultiplier);
                    break;

                case GameConstants.TargetingType.Nova:
                    ExecuteNova(skill, damageMultiplier);
                    break;

                case GameConstants.TargetingType.SingleTarget:
                case GameConstants.TargetingType.Self:
                default:
                    ExecuteMelee(skill, damageMultiplier);
                    break;
            }

            // Spawn cast VFX
            if (def.CastVFXPrefab != null && ObjectPoolManager.Instance != null)
            {
                var vfx = ObjectPoolManager.Instance.Spawn("SkillVFX", transform.position, transform.rotation);
                if (vfx != null)
                    ObjectPoolManager.Instance.DespawnAfterDelay("SkillVFX", vfx, 3f);
            }
        }

        private void SpawnProjectile(PlayerSkillInstance skill, float damageMultiplier)
        {
            var def = skill.Definition;
            int projectileCount = def.ProjectileCount;

            // Check runes for additional projectiles
            // (Rune modifier application would go here)

            Vector3 direction = transform.forward;
            if (InputManager.Instance != null)
            {
                direction = (InputManager.Instance.MouseWorldPosition - transform.position).normalized;
                direction.y = 0;
            }

            for (int i = 0; i < projectileCount; i++)
            {
                float spreadAngle = 0;
                if (projectileCount > 1)
                {
                    spreadAngle = def.ProjectileSpread * (i - (projectileCount - 1) * 0.5f);
                }

                Vector3 projDir = Quaternion.Euler(0, spreadAngle, 0) * direction;

                if (def.ProjectilePrefab != null && ObjectPoolManager.Instance != null)
                {
                    var proj = ObjectPoolManager.Instance.Spawn(
                        "Projectile_" + def.SkillId,
                        transform.position + Vector3.up,
                        Quaternion.LookRotation(projDir));

                    if (proj != null)
                    {
                        var controller = proj.GetComponent<ProjectileController>();
                        if (controller != null)
                        {
                            controller.Initialize(
                                gameObject, projDir,
                                stats.Staerke.Value + stats.Weisheit.Value * 0.5f,
                                damageMultiplier,
                                def.DamageType,
                                "Projectile_" + def.SkillId);
                        }
                    }
                }
            }
        }

        private void ExecuteAoE(PlayerSkillInstance skill, float damageMultiplier)
        {
            Vector3 center = InputManager.Instance != null
                ? InputManager.Instance.MouseWorldPosition
                : transform.position + transform.forward * skill.Definition.Range;

            if (CombatManager.Instance != null)
            {
                CombatManager.Instance.ProcessAoEDamage(
                    gameObject, center, skill.Definition.AoERadius,
                    stats.Weisheit.Value,
                    damageMultiplier,
                    skill.Definition.DamageType,
                    GameConstants.Layers.EnemyMask);
            }
        }

        private void ExecuteCone(PlayerSkillInstance skill, float damageMultiplier)
        {
            hitboxManager?.StartSwing();
            var hits = hitboxManager?.CheckConeHit(skill.Definition.Range, skill.Definition.ConeAngle);
            if (hits != null)
            {
                foreach (var hit in hits)
                {
                    CombatManager.Instance?.ProcessDamage(
                        gameObject, hit,
                        stats.Staerke.Value,
                        damageMultiplier,
                        skill.Definition.DamageType);
                }
            }
            hitboxManager?.EndSwing();
        }

        private void ExecuteNova(PlayerSkillInstance skill, float damageMultiplier)
        {
            if (CombatManager.Instance != null)
            {
                CombatManager.Instance.ProcessAoEDamage(
                    gameObject, transform.position, skill.Definition.AoERadius,
                    stats.Weisheit.Value,
                    damageMultiplier,
                    skill.Definition.DamageType,
                    GameConstants.Layers.EnemyMask);
            }
        }

        private void ExecuteMelee(PlayerSkillInstance skill, float damageMultiplier)
        {
            hitboxManager?.StartSwing();
            var hits = hitboxManager?.CheckMeleeHit(skill.Definition.Range, 120f);
            if (hits != null)
            {
                foreach (var hit in hits)
                {
                    CombatManager.Instance?.ProcessDamage(
                        gameObject, hit,
                        stats.Staerke.Value,
                        damageMultiplier,
                        skill.Definition.DamageType);
                }
            }
            hitboxManager?.EndSwing();
        }

        // Skill management
        public void AssignSkillToSlot(int slotIndex, PlayerSkillInstance skill)
        {
            if (slotIndex < 0 || slotIndex >= MAX_SKILL_SLOTS) return;
            activeSkills[slotIndex] = skill;
            OnSkillSlotChanged?.Invoke(slotIndex, skill);
        }

        public void LearnSkill(SkillDefinition definition)
        {
            var existing = allLearnedSkills.Find(s => s.Definition.SkillId == definition.SkillId);
            if (existing != null) return;

            var instance = new PlayerSkillInstance(definition);
            allLearnedSkills.Add(instance);
        }

        public PlayerSkillInstance GetLearnedSkill(string skillId)
        {
            return allLearnedSkills.Find(s => s.Definition.SkillId == skillId);
        }

        public List<PlayerSkillInstance> GetAllLearnedSkills()
        {
            return new List<PlayerSkillInstance>(allLearnedSkills);
        }
    }
}
