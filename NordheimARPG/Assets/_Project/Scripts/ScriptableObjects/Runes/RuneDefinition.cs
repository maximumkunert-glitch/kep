using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Data
{
    /// <summary>
    /// ScriptableObject for each rune. Based on real Norse runes (Elder Futhark).
    /// Runes are socketed into skill rune slots to modify skill behavior.
    /// </summary>
    [CreateAssetMenu(fileName = "NewRune", menuName = "Nordheim/Rune Definition")]
    public class RuneDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string RuneId;
        public string RuneName; // e.g. "Isa", "Thurisaz", "Fehu"
        public string NorseName; // the actual Elder Futhark name
        public char RuneSymbol; // Unicode rune character: ᛁ, ᚦ, ᚠ etc.
        [TextArea(2, 4)]
        public string Description;
        public Sprite Icon;

        [Header("Classification")]
        public RuneCategory Category;
        public GameConstants.ItemRarity Rarity;

        [Header("Rune Level")]
        public int MaxLevel = 10;
        public float ValuePerLevel; // how much the modifier improves per level

        [Header("Modifiers")]
        public RuneModifier[] Modifiers;

        [Header("Lore")]
        [TextArea(3, 6)]
        public string LoreText;

        [Header("Visual")]
        public Color GlowColor = Color.white;
        public GameObject RuneEffectPrefab; // visual when socketed skill is used
    }

    [System.Serializable]
    public class RuneModifier
    {
        public RuneModifierType Type;
        public float Value;
        public float ValuePerLevel;

        public float GetValue(int runeLevel)
        {
            return Value + ValuePerLevel * (runeLevel - 1);
        }
    }

    public enum RuneModifierType
    {
        // Damage modifiers
        AddFlatDamage,
        IncreasedDamagePercent,
        MoreDamagePercent,
        ConvertDamageType,     // converts skill's damage to a different element

        // Projectile modifiers
        AddProjectile,
        AddPierceCount,
        AddChainCount,
        ProjectileSpeedPercent,

        // AoE modifiers
        AoERadiusPercent,
        AddExplosionOnHit,

        // Cost & Cooldown
        ReduceManaCostPercent,
        ReduceCooldownPercent,
        AddCooldownRecovery,

        // Utility
        LifeStealPercent,
        ManaOnHitFlat,
        SlowOnHitPercent,
        StunChancePercent,
        KnockbackForce,

        // Status effects
        BurnChancePercent,
        PoisonChancePercent,
        FreezeChancePercent,
        BleedChancePercent,

        // Special transformations
        ConvertToChannel,       // makes the skill channeled
        ConvertToNova,          // changes targeting to nova
        AddSummonOnKill,        // summons minion on kill with this skill
        AddCritChancePercent,
        AddCritMultiplierPercent
    }

    /// <summary>
    /// RuneWord: a specific combination of runes that grants extra bonuses.
    /// Like Diablo 2 runewords.
    /// </summary>
    [CreateAssetMenu(fileName = "NewRuneWord", menuName = "Nordheim/Rune Word")]
    public class RuneWordDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string RuneWordId;
        public string DisplayName; // e.g. "Donnergroll"
        [TextArea(2, 4)]
        public string Description;

        [Header("Required Runes (in order)")]
        public string[] RequiredRuneIds;

        [Header("Bonus Modifiers (on top of individual rune effects)")]
        public RuneModifier[] BonusModifiers;

        [Header("Required Slots")]
        public int RequiredSlotCount;

        [Header("Lore")]
        [TextArea(3, 6)]
        public string LoreText;
    }
}
