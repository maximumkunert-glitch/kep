using System.Text;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Items;
using Nordheim.Data;

namespace Nordheim.Inventory
{
    /// <summary>
    /// Generates rich-text tooltips for items: stat coloring, affix display,
    /// set bonus tracking, comparison with currently equipped item.
    /// </summary>
    public static class ItemTooltipGenerator
    {
        public static string Generate(ItemInstance item, ItemInstance comparisonItem = null)
        {
            if (item == null) return "";

            var sb = new StringBuilder();
            var rarityColor = ColorUtility.ToHtmlStringRGB(item.GetRarityColor());

            // Item Name
            sb.AppendLine($"<color=#{rarityColor}><b>{item.GetDisplayName()}</b></color>");

            // Rarity + Type
            string rarityName = GetRarityName(item.Rarity);
            string typeName = GetTypeName(item);
            sb.AppendLine($"<color=#888888>{rarityName} {typeName}</color>");

            // Required Level
            if (item.CachedDefinition != null && item.CachedDefinition.RequiredLevel > 1)
            {
                sb.AppendLine($"<color=#888888>Benoetigtes Level: {item.CachedDefinition.RequiredLevel}</color>");
            }

            sb.AppendLine();

            // Base Stats
            if (item.CachedDefinition != null)
            {
                if (item.CachedDefinition.ItemType == GameConstants.ItemType.Weapon)
                {
                    sb.AppendLine($"Schaden: {item.CachedDefinition.MinDamage:F0} - {item.CachedDefinition.MaxDamage:F0}");
                    sb.AppendLine($"Angriffsgeschwindigkeit: {item.CachedDefinition.AttackSpeed:F2}");
                    if (item.CachedDefinition.BaseDamageType != GameConstants.DamageType.Physical)
                    {
                        string dmgColor = GetDamageTypeColor(item.CachedDefinition.BaseDamageType);
                        sb.AppendLine($"<color=#{dmgColor}>{GetDamageTypeName(item.CachedDefinition.BaseDamageType)}</color>");
                    }
                }
                else if (item.CachedDefinition.BaseArmor > 0)
                {
                    sb.AppendLine($"Ruestung: {item.CachedDefinition.BaseArmor:F0}");
                }
                else if (item.CachedDefinition.BaseBlock > 0)
                {
                    sb.AppendLine($"Blockchance: {item.CachedDefinition.BaseBlock:F0}%");
                }
            }

            // Sockets
            if (item.SocketCount > 0)
            {
                sb.Append("Sockel: ");
                for (int i = 0; i < item.SocketCount; i++)
                {
                    bool filled = item.SocketedRuneIds != null && i < item.SocketedRuneIds.Length
                        && !string.IsNullOrEmpty(item.SocketedRuneIds[i]);
                    sb.Append(filled ? "<color=#FFD700>[R]</color> " : "<color=#666666>[_]</color> ");
                }
                sb.AppendLine();
            }

            sb.AppendLine();

            // Affixes
            foreach (var affix in item.Prefixes)
            {
                foreach (var val in affix.RolledValues)
                {
                    string line = FormatAffixValue(val, comparisonItem);
                    sb.AppendLine($"<color=#4488FF>{line}</color>");
                }
            }
            foreach (var affix in item.Suffixes)
            {
                foreach (var val in affix.RolledValues)
                {
                    string line = FormatAffixValue(val, comparisonItem);
                    sb.AppendLine($"<color=#4488FF>{line}</color>");
                }
            }

            // Set info
            if (!string.IsNullOrEmpty(item.SetId))
            {
                sb.AppendLine();
                sb.AppendLine($"<color=#00FF00>Set: {item.SetId}</color>");
            }

            // Item Level
            sb.AppendLine();
            sb.AppendLine($"<color=#888888>Item Level: {item.ItemLevel}</color>");

            // Gold value
            sb.AppendLine($"<color=#FFD700>Verkaufswert: {item.GetGoldValue()} Gold</color>");

            return sb.ToString();
        }

        private static string FormatAffixValue(RolledAffixValue val, ItemInstance comparison)
        {
            string statName = GetStatName(val.StatType);
            bool isPercent = val.StatType.ToString().Contains("Percent") || val.StatType.ToString().Contains("Resistance");
            string valueStr = isPercent ? $"{val.Value:F1}%" : $"{val.Value:F0}";
            string prefix = val.Value >= 0 ? "+" : "";

            string line = $"{prefix}{valueStr} {statName}";

            // Comparison
            if (comparison != null)
            {
                float compValue = comparison.GetTotalStatValue(val.StatType);
                float diff = val.Value - compValue;
                if (Mathf.Abs(diff) > 0.01f)
                {
                    string diffStr = isPercent ? $"{diff:F1}%" : $"{diff:F0}";
                    string diffColor = diff > 0 ? "00FF00" : "FF4444";
                    line += $" <color=#{diffColor}>({(diff > 0 ? "+" : "")}{diffStr})</color>";
                }
            }

            return line;
        }

        private static string GetRarityName(GameConstants.ItemRarity rarity) => rarity switch
        {
            GameConstants.ItemRarity.Normal => "Normal",
            GameConstants.ItemRarity.Magic => "Magisch",
            GameConstants.ItemRarity.Rare => "Selten",
            GameConstants.ItemRarity.Unique => "Einzigartig",
            GameConstants.ItemRarity.Legendary => "Legendaer",
            _ => ""
        };

        private static string GetTypeName(ItemInstance item)
        {
            if (item.CachedDefinition == null) return "";
            var def = item.CachedDefinition;
            if (def.ItemType == GameConstants.ItemType.Weapon)
                return GetWeaponTypeName(def.WeaponSubType);
            return def.ItemType switch
            {
                GameConstants.ItemType.Helmet => "Helm",
                GameConstants.ItemType.ChestArmor => "Brustpanzer",
                GameConstants.ItemType.Gloves => "Handschuhe",
                GameConstants.ItemType.Boots => "Stiefel",
                GameConstants.ItemType.Belt => "Guertel",
                GameConstants.ItemType.Ring => "Ring",
                GameConstants.ItemType.Amulet => "Amulett",
                GameConstants.ItemType.Shield => "Schild",
                _ => def.ItemType.ToString()
            };
        }

        private static string GetWeaponTypeName(GameConstants.WeaponSubType subType) => subType switch
        {
            GameConstants.WeaponSubType.Sword => "Schwert",
            GameConstants.WeaponSubType.Axe => "Axt",
            GameConstants.WeaponSubType.Hammer => "Hammer",
            GameConstants.WeaponSubType.Dagger => "Dolch",
            GameConstants.WeaponSubType.Staff => "Stab",
            GameConstants.WeaponSubType.Bow => "Bogen",
            GameConstants.WeaponSubType.Spear => "Speer",
            _ => "Waffe"
        };

        private static string GetDamageTypeName(GameConstants.DamageType type) => type switch
        {
            GameConstants.DamageType.Fire => "Feuerschaden",
            GameConstants.DamageType.Ice => "Eisschaden",
            GameConstants.DamageType.Lightning => "Blitzschaden",
            GameConstants.DamageType.Poison => "Giftschaden",
            GameConstants.DamageType.Void => "Leereschaden",
            _ => "Physischer Schaden"
        };

        private static string GetDamageTypeColor(GameConstants.DamageType type) => type switch
        {
            GameConstants.DamageType.Fire => "FF6622",
            GameConstants.DamageType.Ice => "44AAFF",
            GameConstants.DamageType.Lightning => "FFFF44",
            GameConstants.DamageType.Poison => "44FF44",
            GameConstants.DamageType.Void => "9944CC",
            _ => "FFFFFF"
        };

        private static string GetStatName(AffixStatType stat) => stat switch
        {
            AffixStatType.FlatStaerke => "Staerke",
            AffixStatType.FlatGeschick => "Geschick",
            AffixStatType.FlatWeisheit => "Weisheit",
            AffixStatType.FlatVitalitaet => "Vitalitaet",
            AffixStatType.FlatWillenskraft => "Willenskraft",
            AffixStatType.FlatMaxHealth or AffixStatType.PercentMaxHealth => "Max. Gesundheit",
            AffixStatType.FlatMaxMana or AffixStatType.PercentMaxMana => "Max. Mana",
            AffixStatType.FlatArmor or AffixStatType.PercentArmor => "Ruestung",
            AffixStatType.FlatAttackSpeed or AffixStatType.PercentAttackSpeed => "Angriffsgeschwindigkeit",
            AffixStatType.FlatCriticalChance => "Kritische Trefferchance",
            AffixStatType.FlatCriticalMultiplier => "Kritischer Schaden",
            AffixStatType.PercentMovementSpeed => "Bewegungsgeschwindigkeit",
            AffixStatType.FlatFireResistance => "Feuerwiderstand",
            AffixStatType.FlatIceResistance => "Eiswiderstand",
            AffixStatType.FlatLightningResistance => "Blitzwiderstand",
            AffixStatType.FlatPoisonResistance => "Giftwiderstand",
            AffixStatType.FlatVoidResistance => "Leerewiderstand",
            AffixStatType.FlatAllResistances => "Alle Widerstaende",
            AffixStatType.FlatHealthRegen => "Gesundheitsregeneration",
            AffixStatType.FlatManaRegen => "Manaregeneration",
            AffixStatType.FlatMagicFind => "Magische Fundchance",
            _ => stat.ToString()
        };
    }
}
