using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Characters
{
    [System.Serializable]
    public class StatusEffectInstance
    {
        public string EffectId;
        public string DisplayName;
        public GameConstants.DamageType DamageType;
        public float Duration;
        public float RemainingDuration;
        public float TickInterval;
        public float TimeSinceLastTick;
        public float DamagePerTick;
        public float SlowPercent; // 0-1
        public int CurrentStacks;
        public int MaxStacks;
        public object Source;
        public bool IsExpired => RemainingDuration <= 0;

        public StatusEffectInstance(string id, string name, float duration, int maxStacks = 1)
        {
            EffectId = id;
            DisplayName = name;
            Duration = duration;
            RemainingDuration = duration;
            MaxStacks = maxStacks;
            CurrentStacks = 1;
            TickInterval = 1f;
        }
    }

    /// <summary>
    /// Manages active status effects (buffs/debuffs) on any entity.
    /// Handles tick-based damage, stacking, expiration, and stat modification.
    /// </summary>
    [RequireComponent(typeof(CharacterStats))]
    public class StatusEffectHandler : MonoBehaviour
    {
        public event Action<StatusEffectInstance> OnEffectApplied;
        public event Action<StatusEffectInstance> OnEffectRemoved;
        public event Action<StatusEffectInstance> OnEffectTicked;

        private CharacterStats stats;
        private readonly List<StatusEffectInstance> activeEffects = new List<StatusEffectInstance>();
        private readonly List<StatusEffectInstance> toRemove = new List<StatusEffectInstance>();

        public IReadOnlyList<StatusEffectInstance> ActiveEffects => activeEffects;

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
        }

        private void Update()
        {
            float deltaTime = Time.deltaTime;
            toRemove.Clear();

            foreach (var effect in activeEffects)
            {
                effect.RemainingDuration -= deltaTime;

                // Tick damage
                if (effect.DamagePerTick > 0)
                {
                    effect.TimeSinceLastTick += deltaTime;
                    if (effect.TimeSinceLastTick >= effect.TickInterval)
                    {
                        effect.TimeSinceLastTick -= effect.TickInterval;
                        float tickDamage = effect.DamagePerTick * effect.CurrentStacks;
                        stats.TakeDamage(tickDamage);
                        OnEffectTicked?.Invoke(effect);
                    }
                }

                if (effect.IsExpired)
                    toRemove.Add(effect);
            }

            foreach (var effect in toRemove)
            {
                RemoveEffect(effect);
            }
        }

        public void ApplyEffect(StatusEffectInstance newEffect)
        {
            // Check for existing effect of same type
            var existing = activeEffects.Find(e => e.EffectId == newEffect.EffectId);

            if (existing != null)
            {
                // Stack or refresh
                if (existing.CurrentStacks < existing.MaxStacks)
                    existing.CurrentStacks++;

                // Refresh duration
                existing.RemainingDuration = existing.Duration;
                return;
            }

            activeEffects.Add(newEffect);
            OnEffectApplied?.Invoke(newEffect);
            GameEventBus.RaiseStatusEffectChanged(gameObject, newEffect.EffectId, true);
        }

        public void RemoveEffect(StatusEffectInstance effect)
        {
            if (activeEffects.Remove(effect))
            {
                OnEffectRemoved?.Invoke(effect);
                GameEventBus.RaiseStatusEffectChanged(gameObject, effect.EffectId, false);
            }
        }

        public void RemoveEffect(string effectId)
        {
            var effect = activeEffects.Find(e => e.EffectId == effectId);
            if (effect != null) RemoveEffect(effect);
        }

        public void RemoveAllEffects()
        {
            for (int i = activeEffects.Count - 1; i >= 0; i--)
            {
                RemoveEffect(activeEffects[i]);
            }
        }

        public bool HasEffect(string effectId)
        {
            return activeEffects.Exists(e => e.EffectId == effectId);
        }

        public int GetStacks(string effectId)
        {
            var effect = activeEffects.Find(e => e.EffectId == effectId);
            return effect?.CurrentStacks ?? 0;
        }

        public float GetTotalSlowPercent()
        {
            float slow = 0f;
            foreach (var effect in activeEffects)
            {
                slow += effect.SlowPercent * effect.CurrentStacks;
            }
            return Mathf.Min(slow, 0.8f); // Cap at 80% slow
        }

        // Pre-built effect factories
        public static StatusEffectInstance CreateBurn(float damagePerTick, float duration, object source)
        {
            return new StatusEffectInstance("burn", "Verbrennung", duration, 5)
            {
                DamageType = GameConstants.DamageType.Fire,
                DamagePerTick = damagePerTick,
                TickInterval = 0.5f,
                Source = source
            };
        }

        public static StatusEffectInstance CreatePoison(float damagePerTick, float duration, object source)
        {
            return new StatusEffectInstance("poison", "Vergiftung", duration, 10)
            {
                DamageType = GameConstants.DamageType.Poison,
                DamagePerTick = damagePerTick,
                TickInterval = 1f,
                Source = source
            };
        }

        public static StatusEffectInstance CreateFreeze(float duration, object source)
        {
            return new StatusEffectInstance("freeze", "Eingefroren", duration)
            {
                DamageType = GameConstants.DamageType.Ice,
                SlowPercent = 1f, // 100% slow = frozen
                Source = source
            };
        }

        public static StatusEffectInstance CreateSlow(float slowPercent, float duration, object source)
        {
            return new StatusEffectInstance("chill", "Unterkuehlt", duration, 3)
            {
                DamageType = GameConstants.DamageType.Ice,
                SlowPercent = slowPercent,
                Source = source
            };
        }

        public static StatusEffectInstance CreateBleed(float damagePerTick, float duration, object source)
        {
            return new StatusEffectInstance("bleed", "Blutung", duration, 8)
            {
                DamageType = GameConstants.DamageType.Physical,
                DamagePerTick = damagePerTick,
                TickInterval = 1f,
                Source = source
            };
        }

        public static StatusEffectInstance CreateStun(float duration, object source)
        {
            return new StatusEffectInstance("stun", "Betaeubt", duration)
            {
                SlowPercent = 1f,
                Source = source
            };
        }
    }
}
