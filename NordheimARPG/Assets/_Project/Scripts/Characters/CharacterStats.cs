using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Characters
{
    /// <summary>
    /// Stat container with modifier system supporting flat, percentage (increased), and multiplicative (more) modifiers.
    /// This is the numerical backbone referenced by combat, equipment, skills, difficulty, and buffs.
    /// </summary>
    [System.Serializable]
    public class StatModifier
    {
        public enum ModType
        {
            Flat,           // +10 Strength
            PercentAdd,     // +15% increased damage (additive with other PercentAdd)
            PercentMult     // 30% more damage (multiplicative, like PoE "more")
        }

        public float Value;
        public ModType Type;
        public int Priority; // lower = applied first
        public object Source; // reference to what applied this modifier (equipment, skill, buff)

        public StatModifier(float value, ModType type, int priority = 0, object source = null)
        {
            Value = value;
            Type = type;
            Priority = priority;
            Source = source;
        }
    }

    [System.Serializable]
    public class Stat
    {
        [SerializeField] private float baseValue;
        private readonly List<StatModifier> modifiers = new List<StatModifier>();
        private float cachedValue;
        private bool isDirty = true;

        public float BaseValue
        {
            get => baseValue;
            set { baseValue = value; isDirty = true; }
        }

        public float Value
        {
            get
            {
                if (isDirty)
                {
                    cachedValue = CalculateValue();
                    isDirty = false;
                }
                return cachedValue;
            }
        }

        public Stat(float baseValue = 0f)
        {
            this.baseValue = baseValue;
        }

        public void AddModifier(StatModifier mod)
        {
            modifiers.Add(mod);
            isDirty = true;
        }

        public void RemoveModifier(StatModifier mod)
        {
            modifiers.Remove(mod);
            isDirty = true;
        }

        public void RemoveModifiersFromSource(object source)
        {
            modifiers.RemoveAll(m => m.Source == source);
            isDirty = true;
        }

        public void ClearModifiers()
        {
            modifiers.Clear();
            isDirty = true;
        }

        public void SetDirty() => isDirty = true;

        private float CalculateValue()
        {
            float finalValue = baseValue;
            float percentAddSum = 0f;

            // Sort by priority
            modifiers.Sort((a, b) => a.Priority.CompareTo(b.Priority));

            foreach (var mod in modifiers)
            {
                switch (mod.Type)
                {
                    case StatModifier.ModType.Flat:
                        finalValue += mod.Value;
                        break;
                    case StatModifier.ModType.PercentAdd:
                        percentAddSum += mod.Value;
                        break;
                    case StatModifier.ModType.PercentMult:
                        // Apply after flat and percentAdd
                        break;
                }
            }

            // Apply additive percentage
            finalValue *= (1f + percentAddSum);

            // Apply multiplicative percentages
            foreach (var mod in modifiers)
            {
                if (mod.Type == StatModifier.ModType.PercentMult)
                    finalValue *= (1f + mod.Value);
            }

            return finalValue;
        }
    }

    public class CharacterStats : MonoBehaviour
    {
        public event Action OnStatsChanged;
        public event Action OnHealthChanged;
        public event Action OnManaChanged;
        public event Action<int> OnLevelUp;

        [Header("Character Info")]
        [SerializeField] private GameConstants.CharacterClass characterClass;
        [SerializeField] private int level = 1;
        [SerializeField] private float experience;
        [SerializeField] private int unspentStatPoints;
        [SerializeField] private int unspentSkillPoints;

        [Header("Primary Stats")]
        public Stat Staerke = new Stat(10);
        public Stat Geschick = new Stat(10);
        public Stat Weisheit = new Stat(10);
        public Stat Vitalitaet = new Stat(10);
        public Stat Willenskraft = new Stat(10);

        [Header("Derived - Offensive")]
        public Stat PhysicalDamage = new Stat(0);
        public Stat FireDamage = new Stat(0);
        public Stat IceDamage = new Stat(0);
        public Stat LightningDamage = new Stat(0);
        public Stat PoisonDamage = new Stat(0);
        public Stat VoidDamage = new Stat(0);
        public Stat AttackSpeed = new Stat(GameConstants.Stats.BaseAttackSpeed);
        public Stat CastSpeed = new Stat(1f);
        public Stat CriticalChance = new Stat(GameConstants.Combat.BaseCriticalChance);
        public Stat CriticalMultiplier = new Stat(GameConstants.Combat.BaseCriticalMultiplier);

        [Header("Derived - Defensive")]
        public Stat MaxHealth = new Stat(GameConstants.Stats.BaseHealth);
        public Stat MaxMana = new Stat(GameConstants.Stats.BaseMana);
        public Stat Armor = new Stat(0);
        public Stat FireResistance = new Stat(0);
        public Stat IceResistance = new Stat(0);
        public Stat LightningResistance = new Stat(0);
        public Stat PoisonResistance = new Stat(0);
        public Stat VoidResistance = new Stat(0);
        public Stat BlockChance = new Stat(0);
        public Stat Evasion = new Stat(0);
        public Stat HealthRegen = new Stat(1f); // per second
        public Stat ManaRegen = new Stat(2f); // per second

        [Header("Derived - Utility")]
        public Stat MovementSpeed = new Stat(GameConstants.Stats.BaseMovementSpeed);
        public Stat MagicFind = new Stat(GameConstants.Loot.BaseMagicFindMultiplier);
        public Stat ExperienceGain = new Stat(1f);
        public Stat CooldownReduction = new Stat(0f);
        public Stat PickupRadius = new Stat(2f);

        // Runtime health/mana
        public float CurrentHealth { get; private set; }
        public float CurrentMana { get; private set; }
        public float HealthPercent => MaxHealth.Value > 0 ? CurrentHealth / MaxHealth.Value : 0;
        public float ManaPercent => MaxMana.Value > 0 ? CurrentMana / MaxMana.Value : 0;
        public bool IsDead => CurrentHealth <= 0;

        // Level
        public int Level => level;
        public float Experience => experience;
        public int UnspentStatPoints => unspentStatPoints;
        public int UnspentSkillPoints => unspentSkillPoints;
        public GameConstants.CharacterClass Class => characterClass;

        private void Start()
        {
            RecalculateDerivedStats();
            CurrentHealth = MaxHealth.Value;
            CurrentMana = MaxMana.Value;
        }

        private void Update()
        {
            // Health and mana regeneration
            if (!IsDead)
            {
                if (CurrentHealth < MaxHealth.Value)
                {
                    CurrentHealth = Mathf.Min(CurrentHealth + HealthRegen.Value * Time.deltaTime, MaxHealth.Value);
                    OnHealthChanged?.Invoke();
                }

                if (CurrentMana < MaxMana.Value)
                {
                    CurrentMana = Mathf.Min(CurrentMana + ManaRegen.Value * Time.deltaTime, MaxMana.Value);
                    OnManaChanged?.Invoke();
                }
            }
        }

        public void RecalculateDerivedStats()
        {
            // Health = Base + Vitality * PerVitality
            MaxHealth.BaseValue = GameConstants.Stats.BaseHealth + Vitalitaet.Value * GameConstants.Stats.HealthPerVitality;
            MaxMana.BaseValue = GameConstants.Stats.BaseMana + Willenskraft.Value * GameConstants.Stats.ManaPerWillpower;

            // Clamp values
            CurrentHealth = Mathf.Min(CurrentHealth, MaxHealth.Value);
            CurrentMana = Mathf.Min(CurrentMana, MaxMana.Value);

            OnStatsChanged?.Invoke();
        }

        public void TakeDamage(float amount)
        {
            if (IsDead) return;

            CurrentHealth = Mathf.Max(0, CurrentHealth - amount);
            OnHealthChanged?.Invoke();

            if (IsDead)
            {
                OnDeath();
            }
        }

        public void Heal(float amount)
        {
            if (IsDead) return;

            CurrentHealth = Mathf.Min(MaxHealth.Value, CurrentHealth + amount);
            OnHealthChanged?.Invoke();
            GameEventBus.RaiseEntityHealed(gameObject, amount);
        }

        public bool SpendMana(float amount)
        {
            if (CurrentMana < amount) return false;

            CurrentMana -= amount;
            OnManaChanged?.Invoke();
            return true;
        }

        public void RestoreMana(float amount)
        {
            CurrentMana = Mathf.Min(MaxMana.Value, CurrentMana + amount);
            OnManaChanged?.Invoke();
        }

        public void AddExperience(float amount)
        {
            if (level >= GameConstants.Stats.MaxLevel) return;

            float adjustedAmount = amount * ExperienceGain.Value;
            experience += adjustedAmount;
            GameEventBus.RaisePlayerExperienceGained(adjustedAmount);

            while (experience >= GetExperienceForNextLevel() && level < GameConstants.Stats.MaxLevel)
            {
                LevelUp();
            }
        }

        private void LevelUp()
        {
            experience -= GetExperienceForNextLevel();
            level++;
            unspentStatPoints += GameConstants.Stats.StatPointsPerLevel;
            unspentSkillPoints += GameConstants.Stats.SkillPointsPerLevel;

            // Full heal on level up
            RecalculateDerivedStats();
            CurrentHealth = MaxHealth.Value;
            CurrentMana = MaxMana.Value;

            OnLevelUp?.Invoke(level);
            GameEventBus.RaisePlayerLevelUp(level);
        }

        public float GetExperienceForNextLevel()
        {
            // Exponential curve: each level requires more XP
            return 100f * Mathf.Pow(1.15f, level - 1);
        }

        public bool AllocateStatPoint(GameConstants.PrimaryStat stat)
        {
            if (unspentStatPoints <= 0) return false;

            unspentStatPoints--;
            switch (stat)
            {
                case GameConstants.PrimaryStat.Staerke: Staerke.BaseValue++; break;
                case GameConstants.PrimaryStat.Geschick: Geschick.BaseValue++; break;
                case GameConstants.PrimaryStat.Weisheit: Weisheit.BaseValue++; break;
                case GameConstants.PrimaryStat.Vitalitaet: Vitalitaet.BaseValue++; break;
                case GameConstants.PrimaryStat.Willenskraft: Willenskraft.BaseValue++; break;
            }

            RecalculateDerivedStats();
            return true;
        }

        public float GetResistance(GameConstants.DamageType damageType)
        {
            float resistance = damageType switch
            {
                GameConstants.DamageType.Fire => FireResistance.Value,
                GameConstants.DamageType.Ice => IceResistance.Value,
                GameConstants.DamageType.Lightning => LightningResistance.Value,
                GameConstants.DamageType.Poison => PoisonResistance.Value,
                GameConstants.DamageType.Void => VoidResistance.Value,
                _ => 0f
            };
            return Mathf.Min(resistance, GameConstants.Combat.MaxResistance);
        }

        public void Resurrect(float healthPercent = 1f)
        {
            CurrentHealth = MaxHealth.Value * healthPercent;
            OnHealthChanged?.Invoke();
        }

        private void OnDeath()
        {
            Debug.Log($"[CharacterStats] {gameObject.name} has died.");
        }
    }
}
