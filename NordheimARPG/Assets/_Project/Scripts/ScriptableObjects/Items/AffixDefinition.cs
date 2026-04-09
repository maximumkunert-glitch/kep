using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Data
{
    /// <summary>
    /// ScriptableObject for random affixes (prefixes/suffixes).
    /// Items roll affixes from the affix pool based on item level and type restrictions.
    /// </summary>
    [CreateAssetMenu(fileName = "NewAffix", menuName = "Nordheim/Affix Definition")]
    public class AffixDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string AffixId;
        public string AffixName; // e.g. "des Donners", "der Staerke"
        public AffixType Type;

        [Header("Stat Modifiers")]
        public AffixStatModifier[] StatModifiers;

        [Header("Restrictions")]
        public GameConstants.ItemType[] AllowedItemTypes; // empty = all
        public int RequiredItemLevel = 1;
        public int AffixTier = 1; // 1-8, higher = better rolls

        [Header("Weighting")]
        public float DropWeight = 1f; // relative probability in affix pool

        [Header("Display")]
        public Color DisplayColor = Color.white;
    }

    public enum AffixType
    {
        Prefix,
        Suffix
    }

    [System.Serializable]
    public class AffixStatModifier
    {
        public AffixStatType StatType;
        public float MinValue;
        public float MaxValue;

        public float RollValue()
        {
            return Random.Range(MinValue, MaxValue);
        }
    }

    public enum AffixStatType
    {
        // Primary Stats
        FlatStaerke,
        FlatGeschick,
        FlatWeisheit,
        FlatVitalitaet,
        FlatWillenskraft,

        // Offensive
        FlatPhysicalDamage,
        FlatFireDamage,
        FlatIceDamage,
        FlatLightningDamage,
        FlatPoisonDamage,
        FlatVoidDamage,
        PercentPhysicalDamage,
        PercentFireDamage,
        PercentIceDamage,
        PercentLightningDamage,
        PercentPoisonDamage,
        PercentVoidDamage,
        FlatAttackSpeed,
        PercentAttackSpeed,
        FlatCriticalChance,
        FlatCriticalMultiplier,

        // Defensive
        FlatMaxHealth,
        PercentMaxHealth,
        FlatMaxMana,
        PercentMaxMana,
        FlatArmor,
        PercentArmor,
        FlatFireResistance,
        FlatIceResistance,
        FlatLightningResistance,
        FlatPoisonResistance,
        FlatVoidResistance,
        FlatAllResistances,
        FlatBlockChance,
        FlatEvasion,
        FlatHealthRegen,
        FlatManaRegen,

        // Utility
        PercentMovementSpeed,
        FlatMagicFind,
        PercentExperienceGain,
        FlatPickupRadius,
        PercentCooldownReduction,
        FlatLifeOnHit,
        FlatManaOnHit,
        PercentLifeSteal
    }

    /// <summary>
    /// Set bonus definition for multi-piece item sets.
    /// </summary>
    [CreateAssetMenu(fileName = "NewSet", menuName = "Nordheim/Set Definition")]
    public class SetDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string SetId;
        public string SetName; // e.g. "Thors Donnerruestung"
        [TextArea(2, 4)]
        public string LoreDescription;

        [Header("Set Pieces")]
        public string[] SetPieceItemIds;

        [Header("Set Bonuses")]
        public SetBonus[] Bonuses;
    }

    [System.Serializable]
    public class SetBonus
    {
        public int RequiredPieceCount; // 2, 3, 4, etc.
        public AffixStatModifier[] BonusStats;
        [TextArea(1, 2)]
        public string BonusDescription;
    }
}
