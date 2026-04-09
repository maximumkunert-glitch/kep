using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Data
{
    /// <summary>
    /// ScriptableObject defining a skill: stats, targeting, VFX references, rune slots.
    /// One asset per skill in the game.
    /// </summary>
    [CreateAssetMenu(fileName = "NewSkill", menuName = "Nordheim/Skill Definition")]
    public class SkillDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string SkillId;
        public string DisplayName;
        [TextArea(2, 5)]
        public string Description;
        public Sprite Icon;

        [Header("Classification")]
        public GameConstants.SkillType SkillType;
        public GameConstants.CharacterClass ClassRestriction;
        public bool IsUniversal; // available to all classes

        [Header("Damage")]
        public GameConstants.DamageType DamageType;
        public float BaseDamageMultiplier = 1f;
        public float DamagePerRank = 0.1f; // additional multiplier per skill rank

        [Header("Cost & Cooldown")]
        public float ManaCost = 10f;
        public float ManaCostPerRank = 1f;
        public float Cooldown = 1f;
        public float CooldownPerRank; // reduction per rank
        public float CastTime; // 0 = instant
        public float ChannelDuration; // for channeled skills

        [Header("Targeting")]
        public GameConstants.TargetingType TargetingType;
        public float Range = 5f;
        public float AoERadius = 3f;
        public float ConeAngle = 60f;
        public int MaxTargets = 1;
        public bool RequiresLineOfSight = true;

        [Header("Projectile (if applicable)")]
        public GameObject ProjectilePrefab;
        public float ProjectileSpeed = 15f;
        public int ProjectileCount = 1;
        public float ProjectileSpread; // degrees
        public int PierceCount;
        public int ChainCount;

        [Header("Visual & Audio")]
        public GameObject CastVFXPrefab;
        public GameObject ImpactVFXPrefab;
        public AudioClip CastSFX;
        public AudioClip ImpactSFX;
        public string AnimationTrigger = "Skill";

        [Header("Rune Slots")]
        public int RuneSlots; // 0-3, how many runes can be socketed
        public RuneCategory[] AllowedRuneCategories;

        [Header("Skill Tree Position")]
        public int TierLevel = 1; // 1-5
        public int MaxRank = 5;
        public int PointCost = 1;
        public string[] PrerequisiteSkillIds;
        public Vector2 TreePosition; // for UI rendering

        [Header("Status Effects")]
        public string AppliedStatusEffectId;
        public float StatusEffectChance = 1f;
        public float StatusEffectDuration = 3f;

        /// <summary>
        /// Get the damage multiplier at a specific rank.
        /// </summary>
        public float GetDamageMultiplier(int rank)
        {
            return BaseDamageMultiplier + DamagePerRank * (rank - 1);
        }

        /// <summary>
        /// Get the mana cost at a specific rank.
        /// </summary>
        public float GetManaCost(int rank)
        {
            return ManaCost + ManaCostPerRank * (rank - 1);
        }

        /// <summary>
        /// Get the cooldown at a specific rank.
        /// </summary>
        public float GetCooldown(int rank)
        {
            return Mathf.Max(0.1f, Cooldown - CooldownPerRank * (rank - 1));
        }
    }

    public enum RuneCategory
    {
        Elemental,     // Changes/adds elemental damage
        Enhancement,   // Improves skill parameters (more projectiles, bigger AoE)
        Utility,       // Adds utility (life steal, mana return, slow)
        Transformation // Fundamentally changes the skill behavior
    }
}
