using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Data;
using Nordheim.Items;

namespace Nordheim.Loot
{
    /// <summary>
    /// Core loot generation: rolls rarity, selects base item, generates affixes,
    /// applies magic find. Used by LootDropper when enemies die.
    /// </summary>
    public class LootGenerator : MonoBehaviour
    {
        public static LootGenerator Instance { get; private set; }

        [Header("Data")]
        [SerializeField] private ItemDefinition[] allItemDefinitions;
        [SerializeField] private AffixDefinition[] allAffixDefinitions;
        [SerializeField] private SetDefinition[] allSetDefinitions;

        // Cached pools
        private readonly List<AffixDefinition> prefixPool = new List<AffixDefinition>();
        private readonly List<AffixDefinition> suffixPool = new List<AffixDefinition>();

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;

            CacheAffixPools();
        }

        private void CacheAffixPools()
        {
            if (allAffixDefinitions == null) return;

            foreach (var affix in allAffixDefinitions)
            {
                if (affix.Type == AffixType.Prefix)
                    prefixPool.Add(affix);
                else
                    suffixPool.Add(affix);
            }
        }

        /// <summary>
        /// Generate a random item based on a loot table entry.
        /// </summary>
        public ItemInstance GenerateItem(int itemLevel, float magicFind = 1f)
        {
            if (allItemDefinitions == null || allItemDefinitions.Length == 0) return null;

            // Select random base item
            var baseDef = SelectWeightedItem(allItemDefinitions, itemLevel);
            if (baseDef == null) return null;

            return GenerateItemFromBase(baseDef, itemLevel, magicFind);
        }

        /// <summary>
        /// Generate an item from a specific base definition.
        /// </summary>
        public ItemInstance GenerateItemFromBase(ItemDefinition baseDef, int itemLevel, float magicFind = 1f)
        {
            // Roll rarity
            var rarity = RollRarity(magicFind);

            // Override for items with fixed rarity
            if (baseDef.BaseRarity != GameConstants.ItemRarity.Normal)
                rarity = baseDef.BaseRarity;

            var item = new ItemInstance(baseDef, itemLevel, rarity);

            // Generate affixes based on rarity
            GenerateAffixes(item, baseDef.ItemType, itemLevel);

            return item;
        }

        /// <summary>
        /// Generate a specific unique/legendary item.
        /// </summary>
        public ItemInstance GenerateUniqueItem(ItemDefinition baseDef, int itemLevel)
        {
            var item = new ItemInstance(baseDef, itemLevel, GameConstants.ItemRarity.Unique);
            // Unique items have fixed affixes defined in their definition
            // Additional random affixes could be added here
            return item;
        }

        private GameConstants.ItemRarity RollRarity(float magicFind)
        {
            float mf = Mathf.Max(magicFind, 1f);

            float legendaryChance = GameConstants.Rarity.LegendaryWeight * mf;
            float uniqueChance = GameConstants.Rarity.UniqueWeight * mf;
            float rareChance = GameConstants.Rarity.RareWeight * mf;
            float magicChance = GameConstants.Rarity.MagicWeight * mf;
            float normalChance = GameConstants.Rarity.NormalWeight;

            float total = legendaryChance + uniqueChance + rareChance + magicChance + normalChance;
            float roll = Random.Range(0f, total);

            if (roll < legendaryChance) return GameConstants.ItemRarity.Legendary;
            roll -= legendaryChance;
            if (roll < uniqueChance) return GameConstants.ItemRarity.Unique;
            roll -= uniqueChance;
            if (roll < rareChance) return GameConstants.ItemRarity.Rare;
            roll -= rareChance;
            if (roll < magicChance) return GameConstants.ItemRarity.Magic;

            return GameConstants.ItemRarity.Normal;
        }

        private void GenerateAffixes(ItemInstance item, GameConstants.ItemType itemType, int itemLevel)
        {
            int maxPrefixes, maxSuffixes;

            switch (item.Rarity)
            {
                case GameConstants.ItemRarity.Magic:
                    maxPrefixes = 1;
                    maxSuffixes = 1;
                    break;
                case GameConstants.ItemRarity.Rare:
                    maxPrefixes = 3;
                    maxSuffixes = 3;
                    break;
                case GameConstants.ItemRarity.Legendary:
                    maxPrefixes = 4;
                    maxSuffixes = 4;
                    break;
                default:
                    return; // Normal and Unique don't get random affixes
            }

            // Roll number of actual affixes (at least 1 for magic+)
            int numPrefixes = Random.Range(1, maxPrefixes + 1);
            int numSuffixes = Random.Range(item.Rarity == GameConstants.ItemRarity.Magic ? 0 : 1, maxSuffixes + 1);

            // Generate prefixes
            var usedAffixes = new HashSet<string>();
            for (int i = 0; i < numPrefixes; i++)
            {
                var affix = RollAffix(prefixPool, itemType, itemLevel, usedAffixes);
                if (affix != null)
                {
                    item.Prefixes.Add(CreateRolledAffix(affix));
                    usedAffixes.Add(affix.AffixId);
                }
            }

            // Generate suffixes
            for (int i = 0; i < numSuffixes; i++)
            {
                var affix = RollAffix(suffixPool, itemType, itemLevel, usedAffixes);
                if (affix != null)
                {
                    item.Suffixes.Add(CreateRolledAffix(affix));
                    usedAffixes.Add(affix.AffixId);
                }
            }
        }

        private AffixDefinition RollAffix(
            List<AffixDefinition> pool,
            GameConstants.ItemType itemType,
            int itemLevel,
            HashSet<string> usedAffixes)
        {
            // Filter eligible affixes
            var eligible = new List<AffixDefinition>();
            float totalWeight = 0f;

            foreach (var affix in pool)
            {
                if (usedAffixes.Contains(affix.AffixId)) continue;
                if (affix.RequiredItemLevel > itemLevel) continue;

                // Check item type restriction
                if (affix.AllowedItemTypes != null && affix.AllowedItemTypes.Length > 0)
                {
                    bool allowed = false;
                    foreach (var type in affix.AllowedItemTypes)
                    {
                        if (type == itemType) { allowed = true; break; }
                    }
                    if (!allowed) continue;
                }

                eligible.Add(affix);
                totalWeight += affix.DropWeight;
            }

            if (eligible.Count == 0) return null;

            // Weighted random selection
            float roll = Random.Range(0f, totalWeight);
            foreach (var affix in eligible)
            {
                roll -= affix.DropWeight;
                if (roll <= 0) return affix;
            }

            return eligible[eligible.Count - 1];
        }

        private RolledAffix CreateRolledAffix(AffixDefinition def)
        {
            var rolled = new RolledAffix
            {
                AffixId = def.AffixId,
                AffixName = def.AffixName,
                Type = def.Type
            };

            if (def.StatModifiers != null)
            {
                foreach (var mod in def.StatModifiers)
                {
                    rolled.RolledValues.Add(new RolledAffixValue
                    {
                        StatType = mod.StatType,
                        Value = mod.RollValue(),
                        MinPossible = mod.MinValue,
                        MaxPossible = mod.MaxValue
                    });
                }
            }

            return rolled;
        }

        private ItemDefinition SelectWeightedItem(ItemDefinition[] items, int itemLevel)
        {
            var eligible = new List<ItemDefinition>();
            float totalWeight = 0f;

            foreach (var item in items)
            {
                if (item.RequiredLevel > itemLevel + 5) continue; // Some tolerance
                eligible.Add(item);
                totalWeight += item.DropWeight;
            }

            if (eligible.Count == 0) return items.Length > 0 ? items[0] : null;

            float roll = Random.Range(0f, totalWeight);
            foreach (var item in eligible)
            {
                roll -= item.DropWeight;
                if (roll <= 0) return item;
            }

            return eligible[eligible.Count - 1];
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
