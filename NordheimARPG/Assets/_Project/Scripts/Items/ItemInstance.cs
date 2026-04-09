using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Data;

namespace Nordheim.Items
{
    /// <summary>
    /// Runtime representation of a generated item with rolled affixes.
    /// This is a plain C# class (not MonoBehaviour, not ScriptableObject).
    /// Serializable for save/load and network sync.
    /// </summary>
    [System.Serializable]
    public class ItemInstance
    {
        [Header("Core")]
        public string Guid; // unique per item in the game
        public string BaseDefinitionId; // reference to ItemDefinition
        public int ItemLevel;
        public GameConstants.ItemRarity Rarity;

        [Header("Rolled Stats")]
        public List<RolledAffix> Prefixes = new List<RolledAffix>();
        public List<RolledAffix> Suffixes = new List<RolledAffix>();

        [Header("Sockets")]
        public string[] SocketedRuneIds; // rune IDs in sockets
        public int SocketCount;

        [Header("Set")]
        public string SetId; // if part of a set

        [Header("State")]
        public bool IsIdentified = true;
        public int StackCount = 1;

        // Transient (not serialized)
        [NonSerialized] public ItemDefinition CachedDefinition;

        public ItemInstance()
        {
            Guid = System.Guid.NewGuid().ToString();
        }

        public ItemInstance(ItemDefinition baseDef, int itemLevel, GameConstants.ItemRarity rarity)
        {
            Guid = System.Guid.NewGuid().ToString();
            BaseDefinitionId = baseDef.ItemId;
            CachedDefinition = baseDef;
            ItemLevel = itemLevel;
            Rarity = rarity;
            SocketCount = baseDef.MaxSockets;
            SocketedRuneIds = new string[SocketCount];
        }

        public string GetDisplayName()
        {
            string baseName = CachedDefinition?.ItemName ?? BaseDefinitionId;

            if (Rarity == GameConstants.ItemRarity.Unique || Rarity == GameConstants.ItemRarity.Legendary)
                return baseName; // Uniques have their own names

            // Construct name from affixes
            string prefix = Prefixes.Count > 0 ? Prefixes[0].AffixName + " " : "";
            string suffix = Suffixes.Count > 0 ? " " + Suffixes[0].AffixName : "";

            return $"{prefix}{baseName}{suffix}";
        }

        public Color GetRarityColor()
        {
            return Rarity switch
            {
                GameConstants.ItemRarity.Normal => Color.white,
                GameConstants.ItemRarity.Magic => new Color(0.3f, 0.5f, 1f),       // Blue
                GameConstants.ItemRarity.Rare => new Color(1f, 1f, 0.3f),           // Yellow
                GameConstants.ItemRarity.Unique => new Color(0.6f, 0.4f, 0.2f),     // Brown/Orange
                GameConstants.ItemRarity.Legendary => new Color(1f, 0.5f, 0f),       // Orange
                _ => Color.white
            };
        }

        public float GetTotalStatValue(AffixStatType statType)
        {
            float total = 0f;
            foreach (var affix in Prefixes)
            {
                foreach (var mod in affix.RolledValues)
                {
                    if (mod.StatType == statType)
                        total += mod.Value;
                }
            }
            foreach (var affix in Suffixes)
            {
                foreach (var mod in affix.RolledValues)
                {
                    if (mod.StatType == statType)
                        total += mod.Value;
                }
            }
            return total;
        }

        public int GetGoldValue()
        {
            int baseValue = CachedDefinition?.BaseGoldValue ?? 1;
            float rarityMult = Rarity switch
            {
                GameConstants.ItemRarity.Normal => 1f,
                GameConstants.ItemRarity.Magic => 3f,
                GameConstants.ItemRarity.Rare => 10f,
                GameConstants.ItemRarity.Unique => 50f,
                GameConstants.ItemRarity.Legendary => 200f,
                _ => 1f
            };
            return Mathf.RoundToInt(baseValue * rarityMult * (1 + ItemLevel * 0.1f));
        }

        public bool HasEmptySocket()
        {
            if (SocketedRuneIds == null) return false;
            foreach (var id in SocketedRuneIds)
            {
                if (string.IsNullOrEmpty(id)) return true;
            }
            return false;
        }

        public bool SocketRune(string runeId)
        {
            if (SocketedRuneIds == null) return false;
            for (int i = 0; i < SocketedRuneIds.Length; i++)
            {
                if (string.IsNullOrEmpty(SocketedRuneIds[i]))
                {
                    SocketedRuneIds[i] = runeId;
                    return true;
                }
            }
            return false;
        }
    }

    [System.Serializable]
    public class RolledAffix
    {
        public string AffixId;
        public string AffixName;
        public AffixType Type;
        public List<RolledAffixValue> RolledValues = new List<RolledAffixValue>();
    }

    [System.Serializable]
    public class RolledAffixValue
    {
        public AffixStatType StatType;
        public float Value;
        public float MinPossible; // for tooltip display
        public float MaxPossible;
    }
}
