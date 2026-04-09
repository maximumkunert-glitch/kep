using UnityEngine;

namespace Nordheim.Core
{
    /// <summary>
    /// Static constants used throughout the game: layer masks, tags, stat caps, formula constants.
    /// </summary>
    public static class GameConstants
    {
        // Layers
        public static class Layers
        {
            public const string Player = "Player";
            public const string Enemy = "Enemy";
            public const string Projectile = "Projectile";
            public const string Ground = "Ground";
            public const string Obstacle = "Obstacle";
            public const string Interactable = "Interactable";
            public const string ItemPickup = "ItemPickup";
            public const string PvPZone = "PvPZone";

            public static int PlayerMask => LayerMask.GetMask(Player);
            public static int EnemyMask => LayerMask.GetMask(Enemy);
            public static int GroundMask => LayerMask.GetMask(Ground);
            public static int CombatTargetMask => LayerMask.GetMask(Player, Enemy);
        }

        // Tags
        public static class Tags
        {
            public const string Player = "Player";
            public const string Enemy = "Enemy";
            public const string NPC = "NPC";
            public const string Boss = "Boss";
            public const string ItemPickup = "ItemPickup";
            public const string Portal = "Portal";
            public const string Waypoint = "Waypoint";
            public const string Destructible = "Destructible";
        }

        // Combat Formula Constants
        public static class Combat
        {
            public const float DamageReductionConstant = 100f; // K in defense formula
            public const float BaseCriticalChance = 0.05f; // 5%
            public const float BaseCriticalMultiplier = 1.5f; // 150%
            public const float MaxCriticalChance = 0.95f;
            public const float MaxResistance = 0.75f; // 75% cap
            public const float MaxBlockChance = 0.75f;
            public const float StatusEffectMaxStacks = 10;
            public const float MinDamage = 1f;
        }

        // Character Stat Caps
        public static class Stats
        {
            public const int MaxLevel = 100;
            public const int SkillPointsPerLevel = 1;
            public const int StatPointsPerLevel = 5;
            public const float BaseHealth = 100f;
            public const float HealthPerVitality = 10f;
            public const float BaseMana = 50f;
            public const float ManaPerWillpower = 5f;
            public const float BaseMovementSpeed = 5f;
            public const float MaxMovementSpeed = 15f;
            public const float BaseAttackSpeed = 1f;
            public const float MaxAttackSpeed = 5f;
        }

        // Loot
        public static class Loot
        {
            public const int MaxAffixesMagic = 2; // 1 prefix + 1 suffix
            public const int MaxAffixesRare = 6; // 3 prefix + 3 suffix
            public const int MaxAffixesUnique = 4; // fixed
            public const int MaxAffixesLegendary = 8; // 4 prefix + 4 suffix
            public const int MaxSockets = 3;
            public const float BaseMagicFindMultiplier = 1f;
        }

        // Item Rarities
        public static class Rarity
        {
            public const float NormalWeight = 60f;
            public const float MagicWeight = 25f;
            public const float RareWeight = 10f;
            public const float UniqueWeight = 4f;
            public const float LegendaryWeight = 1f;
        }

        // Inventory
        public static class Inventory
        {
            public const int GridWidth = 10;
            public const int GridHeight = 6;
            public const int StashTabWidth = 12;
            public const int StashTabHeight = 12;
            public const int MaxStashTabs = 8;
            public const int RunePouchSlots = 20;
        }

        // Multiplayer
        public static class Network
        {
            public const int TownMaxPlayers = 50;
            public const int CombatZoneMaxPlayers = 6;
            public const int DungeonMaxPlayers = 4;
            public const float NetworkTickRate = 30f; // updates per second
            public const float PositionSyncThreshold = 0.01f;
        }

        // Procedural Generation
        public static class ProceduralGen
        {
            public const int MinRooms = 8;
            public const int MaxRooms = 20;
            public const int MinRoomSize = 10;
            public const int MaxRoomSize = 30;
            public const int CorridorWidth = 3;
        }

        // Difficulty Scaling
        public static class Difficulty
        {
            public const float MinMultiplier = 0.5f;
            public const float MaxMultiplier = 3.0f;
            public const float AdjustmentRate = 0.05f; // per evaluation
            public const float EvaluationInterval = 30f; // seconds
            public const float TargetDeathRate = 0.1f; // 10% of combat encounters
            public const float TargetKillSpeed = 5f; // seconds per enemy average
        }

        // Damage Types
        public enum DamageType
        {
            Physical,
            Fire,
            Ice,
            Lightning,
            Poison,
            Void
        }

        // Item Types
        public enum ItemType
        {
            Weapon,
            Helmet,
            ChestArmor,
            Gloves,
            Boots,
            Belt,
            Ring,
            Amulet,
            Shield,
            Consumable,
            Rune,
            Map,
            Currency,
            Cosmetic
        }

        // Weapon Subtypes
        public enum WeaponSubType
        {
            Sword,
            Axe,
            Hammer,
            Dagger,
            Staff,
            Bow,
            Spear
        }

        // Item Rarity
        public enum ItemRarity
        {
            Normal,
            Magic,
            Rare,
            Unique,
            Legendary
        }

        // Character Classes
        public enum CharacterClass
        {
            Thorborn,
            LokisKind,
            OdinsAuge,
            FreyjasErbe,
            TyrsSchwert
        }

        // Skill Targeting
        public enum TargetingType
        {
            Self,
            SingleTarget,
            AoECircle,
            AoECone,
            Projectile,
            Chain,
            Nova,
            Line,
            Beam
        }

        // Skill Types
        public enum SkillType
        {
            Active,
            Passive,
            Aura,
            Toggle,
            Channel
        }

        // Primary Stats
        public enum PrimaryStat
        {
            Staerke,     // Strength - physical damage, armor
            Geschick,    // Dexterity - attack speed, crit chance, evasion
            Weisheit,    // Intelligence - spell damage, mana, resistances
            Vitalitaet,  // Vitality - health, health regen
            Willenskraft // Willpower - mana, status effect duration, cooldown reduction
        }

        // Equipment Slots
        public enum EquipmentSlot
        {
            MainHand,
            OffHand,
            Helmet,
            ChestArmor,
            Gloves,
            Boots,
            Belt,
            Ring1,
            Ring2,
            Amulet
        }
    }
}
