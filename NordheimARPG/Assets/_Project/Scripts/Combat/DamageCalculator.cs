using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;

namespace Nordheim.Combat
{
    /// <summary>
    /// Pure static damage calculator. Applies the PoE-inspired damage formula:
    /// FinalDamage = BaseDamage * SkillMult * (1 + IncreasedDmg%) * MoreMults * CritMult / (1 + Def/K) * (1 - Res%)
    /// Deterministic for server authority.
    /// </summary>
    public struct DamageContext
    {
        public float BaseDamage;
        public float SkillMultiplier;
        public GameConstants.DamageType DamageType;
        public float IncreasedDamagePercent; // additive sum of all "increased" modifiers
        public float[] MoreMultipliers; // array of "more" multipliers (each is multiplicative)
        public float CriticalChance;
        public float CriticalMultiplier;
        public bool ForceCrit;

        // Target info
        public float TargetArmor;
        public float TargetResistance;
        public float TargetBlockChance;
        public float TargetBlockReduction;
    }

    public struct DamageResult
    {
        public float FinalDamage;
        public float RawDamage; // before defense
        public bool IsCritical;
        public bool IsBlocked;
        public GameConstants.DamageType DamageType;
    }

    public static class DamageCalculator
    {
        public static DamageResult Calculate(DamageContext ctx)
        {
            var result = new DamageResult
            {
                DamageType = ctx.DamageType
            };

            // Step 1: Base damage * skill multiplier
            float damage = ctx.BaseDamage * Mathf.Max(ctx.SkillMultiplier, 0.01f);

            // Step 2: Apply additive "increased" damage
            damage *= (1f + ctx.IncreasedDamagePercent);

            // Step 3: Apply multiplicative "more" damage multipliers
            if (ctx.MoreMultipliers != null)
            {
                foreach (float mult in ctx.MoreMultipliers)
                {
                    damage *= (1f + mult);
                }
            }

            // Step 4: Critical hit check
            float critChance = Mathf.Min(ctx.CriticalChance, GameConstants.Combat.MaxCriticalChance);
            result.IsCritical = ctx.ForceCrit || Random.value < critChance;

            if (result.IsCritical)
            {
                damage *= Mathf.Max(ctx.CriticalMultiplier, 1f);
            }

            result.RawDamage = damage;

            // Step 5: Apply armor / defense reduction (for physical)
            if (ctx.DamageType == GameConstants.DamageType.Physical)
            {
                float defenseReduction = ctx.TargetArmor / (ctx.TargetArmor + GameConstants.Combat.DamageReductionConstant);
                damage *= (1f - defenseReduction);
            }

            // Step 6: Apply elemental resistance
            float resistance = Mathf.Min(ctx.TargetResistance, GameConstants.Combat.MaxResistance);
            damage *= (1f - resistance);

            // Step 7: Block check
            if (Random.value < Mathf.Min(ctx.TargetBlockChance, GameConstants.Combat.MaxBlockChance))
            {
                result.IsBlocked = true;
                damage *= (1f - ctx.TargetBlockReduction);
            }

            // Step 8: Enforce minimum damage
            result.FinalDamage = Mathf.Max(damage, GameConstants.Combat.MinDamage);

            return result;
        }

        /// <summary>
        /// Convenience method for simple damage calculation between two entities.
        /// </summary>
        public static DamageResult CalculateSimple(
            CharacterStats attacker,
            CharacterStats target,
            float baseDamage,
            float skillMultiplier,
            GameConstants.DamageType damageType)
        {
            var ctx = new DamageContext
            {
                BaseDamage = baseDamage,
                SkillMultiplier = skillMultiplier,
                DamageType = damageType,
                IncreasedDamagePercent = GetIncreasedDamage(attacker, damageType),
                CriticalChance = attacker.CriticalChance.Value,
                CriticalMultiplier = attacker.CriticalMultiplier.Value,
                TargetArmor = target.Armor.Value,
                TargetResistance = target.GetResistance(damageType),
                TargetBlockChance = target.BlockChance.Value,
                TargetBlockReduction = 0.5f
            };

            return Calculate(ctx);
        }

        private static float GetIncreasedDamage(CharacterStats attacker, GameConstants.DamageType type)
        {
            return type switch
            {
                GameConstants.DamageType.Physical => attacker.PhysicalDamage.Value / 100f,
                GameConstants.DamageType.Fire => attacker.FireDamage.Value / 100f,
                GameConstants.DamageType.Ice => attacker.IceDamage.Value / 100f,
                GameConstants.DamageType.Lightning => attacker.LightningDamage.Value / 100f,
                GameConstants.DamageType.Poison => attacker.PoisonDamage.Value / 100f,
                GameConstants.DamageType.Void => attacker.VoidDamage.Value / 100f,
                _ => 0f
            };
        }
    }
}
