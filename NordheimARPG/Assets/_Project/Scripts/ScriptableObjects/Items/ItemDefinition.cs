using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Data
{
    /// <summary>
    /// ScriptableObject base definition for all item templates.
    /// Represents the base type of an item before random affixes are applied.
    /// </summary>
    [CreateAssetMenu(fileName = "NewItem", menuName = "Nordheim/Item Definition")]
    public class ItemDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string ItemId;
        public string ItemName;
        [TextArea(2, 4)]
        public string Description;
        public Sprite Icon;

        [Header("Classification")]
        public GameConstants.ItemType ItemType;
        public GameConstants.WeaponSubType WeaponSubType; // only for weapons
        public GameConstants.ItemRarity BaseRarity; // some items are always unique/legendary

        [Header("Requirements")]
        public int RequiredLevel = 1;
        public GameConstants.CharacterClass RequiredClass; // or None for universal
        public bool IsClassRestricted;

        [Header("Base Stats - Weapon")]
        public float MinDamage;
        public float MaxDamage;
        public float AttackSpeed = 1f;
        public float CriticalChanceBonus;
        public GameConstants.DamageType BaseDamageType = GameConstants.DamageType.Physical;

        [Header("Base Stats - Armor")]
        public float BaseArmor;
        public float BaseEvasion;
        public float BaseBlock; // for shields

        [Header("Sockets")]
        public int MaxSockets; // 0-3 for rune sockets on gear

        [Header("Item Size (Inventory Grid)")]
        public int GridWidth = 1;
        public int GridHeight = 1;

        [Header("Economy")]
        public int BaseGoldValue = 1;
        public float DropWeight = 1f; // relative probability in loot tables

        [Header("Visual")]
        public GameObject WorldDropPrefab; // 3D model on ground
        public GameObject EquippedPrefab; // model when worn/held
    }
}
