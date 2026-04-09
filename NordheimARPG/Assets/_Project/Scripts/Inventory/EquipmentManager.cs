using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Items;
using Nordheim.Data;

namespace Nordheim.Inventory
{
    /// <summary>
    /// Equipment slots: equip, unequip, swap. Triggers stat recalculation on change.
    /// 10 equipment slots matching the EquipmentSlot enum.
    /// </summary>
    public class EquipmentManager : MonoBehaviour
    {
        private readonly Dictionary<GameConstants.EquipmentSlot, ItemInstance> equippedItems
            = new Dictionary<GameConstants.EquipmentSlot, ItemInstance>();

        private CharacterStats stats;
        private InventoryManager inventory;

        public event Action<GameConstants.EquipmentSlot, ItemInstance> OnItemEquipped;
        public event Action<GameConstants.EquipmentSlot, ItemInstance> OnItemUnequipped;
        public event Action OnEquipmentChanged;

        // Track stat modifiers applied by equipment
        private readonly Dictionary<string, List<StatModifier>> appliedModifiers
            = new Dictionary<string, List<StatModifier>>();

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
            inventory = GetComponent<InventoryManager>();
        }

        public bool EquipItem(GameConstants.EquipmentSlot slot, ItemInstance item)
        {
            if (item == null) return false;

            // Validate slot compatibility
            if (!IsValidSlotForItem(slot, item)) return false;

            // Check requirements
            if (item.CachedDefinition != null)
            {
                if (stats.Level < item.CachedDefinition.RequiredLevel)
                {
                    Debug.Log($"[Equipment] Level too low. Required: {item.CachedDefinition.RequiredLevel}");
                    return false;
                }
            }

            // Unequip current item in that slot
            if (equippedItems.ContainsKey(slot))
            {
                UnequipItem(slot);
            }

            // Equip new item
            equippedItems[slot] = item;

            // Apply stat modifiers
            ApplyItemStats(item);

            // Remove from inventory
            inventory?.RemoveItem(item.Guid);

            OnItemEquipped?.Invoke(slot, item);
            OnEquipmentChanged?.Invoke();

            var eventData = new ItemInstanceData { Guid = item.Guid, BaseDefinitionId = item.BaseDefinitionId };
            GameEventBus.RaiseItemEquipped(eventData, (int)slot);

            stats.RecalculateDerivedStats();

            return true;
        }

        public ItemInstance UnequipItem(GameConstants.EquipmentSlot slot)
        {
            if (!equippedItems.TryGetValue(slot, out var item)) return null;

            // Remove stat modifiers
            RemoveItemStats(item);

            equippedItems.Remove(slot);

            // Try to add back to inventory
            inventory?.AddItem(item);

            OnItemUnequipped?.Invoke(slot, item);
            OnEquipmentChanged?.Invoke();

            var eventData = new ItemInstanceData { Guid = item.Guid, BaseDefinitionId = item.BaseDefinitionId };
            GameEventBus.RaiseItemUnequipped(eventData, (int)slot);

            stats.RecalculateDerivedStats();

            return item;
        }

        public ItemInstance GetEquippedItem(GameConstants.EquipmentSlot slot)
        {
            return equippedItems.TryGetValue(slot, out var item) ? item : null;
        }

        public bool IsSlotOccupied(GameConstants.EquipmentSlot slot)
        {
            return equippedItems.ContainsKey(slot);
        }

        public Dictionary<GameConstants.EquipmentSlot, ItemInstance> GetAllEquipped()
        {
            return new Dictionary<GameConstants.EquipmentSlot, ItemInstance>(equippedItems);
        }

        // Set bonus tracking
        public int GetEquippedSetPieceCount(string setId)
        {
            int count = 0;
            foreach (var kvp in equippedItems)
            {
                if (kvp.Value.SetId == setId)
                    count++;
            }
            return count;
        }

        private void ApplyItemStats(ItemInstance item)
        {
            var mods = new List<StatModifier>();

            // Apply affix stats
            void ProcessAffixes(List<RolledAffix> affixes)
            {
                foreach (var affix in affixes)
                {
                    foreach (var val in affix.RolledValues)
                    {
                        var mod = CreateStatModifier(val, item);
                        if (mod != null)
                        {
                            ApplyModToStat(val.StatType, mod);
                            mods.Add(mod);
                        }
                    }
                }
            }

            ProcessAffixes(item.Prefixes);
            ProcessAffixes(item.Suffixes);

            appliedModifiers[item.Guid] = mods;
        }

        private void RemoveItemStats(ItemInstance item)
        {
            if (appliedModifiers.TryGetValue(item.Guid, out var mods))
            {
                foreach (var mod in mods)
                {
                    RemoveModFromAllStats(mod);
                }
                appliedModifiers.Remove(item.Guid);
            }
        }

        private StatModifier CreateStatModifier(RolledAffixValue val, ItemInstance source)
        {
            bool isPercent = val.StatType.ToString().StartsWith("Percent");
            return new StatModifier(
                val.Value,
                isPercent ? StatModifier.ModType.PercentAdd : StatModifier.ModType.Flat,
                0,
                source);
        }

        private void ApplyModToStat(AffixStatType statType, StatModifier mod)
        {
            Stat targetStat = GetStatForAffixType(statType);
            targetStat?.AddModifier(mod);
        }

        private void RemoveModFromAllStats(StatModifier mod)
        {
            // Remove from all possible stats
            stats.Staerke.RemoveModifier(mod);
            stats.Geschick.RemoveModifier(mod);
            stats.Weisheit.RemoveModifier(mod);
            stats.Vitalitaet.RemoveModifier(mod);
            stats.Willenskraft.RemoveModifier(mod);
            stats.MaxHealth.RemoveModifier(mod);
            stats.MaxMana.RemoveModifier(mod);
            stats.Armor.RemoveModifier(mod);
            stats.AttackSpeed.RemoveModifier(mod);
            stats.CriticalChance.RemoveModifier(mod);
            stats.CriticalMultiplier.RemoveModifier(mod);
            stats.MovementSpeed.RemoveModifier(mod);
            stats.MagicFind.RemoveModifier(mod);
            stats.FireResistance.RemoveModifier(mod);
            stats.IceResistance.RemoveModifier(mod);
            stats.LightningResistance.RemoveModifier(mod);
            stats.PoisonResistance.RemoveModifier(mod);
            stats.VoidResistance.RemoveModifier(mod);
        }

        private Stat GetStatForAffixType(AffixStatType statType)
        {
            return statType switch
            {
                AffixStatType.FlatStaerke => stats.Staerke,
                AffixStatType.FlatGeschick => stats.Geschick,
                AffixStatType.FlatWeisheit => stats.Weisheit,
                AffixStatType.FlatVitalitaet => stats.Vitalitaet,
                AffixStatType.FlatWillenskraft => stats.Willenskraft,
                AffixStatType.FlatMaxHealth or AffixStatType.PercentMaxHealth => stats.MaxHealth,
                AffixStatType.FlatMaxMana or AffixStatType.PercentMaxMana => stats.MaxMana,
                AffixStatType.FlatArmor or AffixStatType.PercentArmor => stats.Armor,
                AffixStatType.FlatAttackSpeed or AffixStatType.PercentAttackSpeed => stats.AttackSpeed,
                AffixStatType.FlatCriticalChance => stats.CriticalChance,
                AffixStatType.FlatCriticalMultiplier => stats.CriticalMultiplier,
                AffixStatType.PercentMovementSpeed => stats.MovementSpeed,
                AffixStatType.FlatMagicFind => stats.MagicFind,
                AffixStatType.FlatFireResistance => stats.FireResistance,
                AffixStatType.FlatIceResistance => stats.IceResistance,
                AffixStatType.FlatLightningResistance => stats.LightningResistance,
                AffixStatType.FlatPoisonResistance => stats.PoisonResistance,
                AffixStatType.FlatVoidResistance => stats.VoidResistance,
                AffixStatType.FlatHealthRegen => stats.HealthRegen,
                AffixStatType.FlatManaRegen => stats.ManaRegen,
                _ => null
            };
        }

        private bool IsValidSlotForItem(GameConstants.EquipmentSlot slot, ItemInstance item)
        {
            if (item.CachedDefinition == null) return true;
            var type = item.CachedDefinition.ItemType;

            return slot switch
            {
                GameConstants.EquipmentSlot.MainHand => type == GameConstants.ItemType.Weapon,
                GameConstants.EquipmentSlot.OffHand => type == GameConstants.ItemType.Shield || type == GameConstants.ItemType.Weapon,
                GameConstants.EquipmentSlot.Helmet => type == GameConstants.ItemType.Helmet,
                GameConstants.EquipmentSlot.ChestArmor => type == GameConstants.ItemType.ChestArmor,
                GameConstants.EquipmentSlot.Gloves => type == GameConstants.ItemType.Gloves,
                GameConstants.EquipmentSlot.Boots => type == GameConstants.ItemType.Boots,
                GameConstants.EquipmentSlot.Belt => type == GameConstants.ItemType.Belt,
                GameConstants.EquipmentSlot.Ring1 or GameConstants.EquipmentSlot.Ring2 => type == GameConstants.ItemType.Ring,
                GameConstants.EquipmentSlot.Amulet => type == GameConstants.ItemType.Amulet,
                _ => false
            };
        }
    }
}
