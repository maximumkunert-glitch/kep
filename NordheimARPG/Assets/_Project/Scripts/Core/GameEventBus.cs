using System;
using UnityEngine;

namespace Nordheim.Core
{
    /// <summary>
    /// Central event pub-sub system for decoupled communication between game systems.
    /// All events are static for global access. Systems subscribe/unsubscribe in OnEnable/OnDisable.
    /// </summary>
    public static class GameEventBus
    {
        // Game State
        public static event Action<GameState, GameState> OnGameStateChanged;

        // Combat Events
        public static event Action<GameObject, GameObject, float> OnDamageDealt; // attacker, target, amount
        public static event Action<GameObject, GameObject> OnEntityKilled; // killer, victim
        public static event Action<GameObject, float> OnEntityHealed; // target, amount
        public static event Action<GameObject, string> OnSkillUsed; // caster, skillId
        public static event Action<GameObject, string, bool> OnStatusEffectChanged; // target, effectId, applied

        // Loot Events
        public static event Action<GameObject, ItemInstanceData> OnItemPickedUp; // player, item
        public static event Action<GameObject, ItemInstanceData> OnItemDropped; // source, item
        public static event Action<ItemInstanceData, int> OnItemEquipped; // item, slotIndex
        public static event Action<ItemInstanceData, int> OnItemUnequipped; // item, slotIndex

        // Player Events
        public static event Action<int> OnPlayerLevelUp; // newLevel
        public static event Action<float> OnPlayerExperienceGained; // amount
        public static event Action<string, int> OnSkillPointAllocated; // skillId, newRank
        public static event Action<string, string> OnRuneSocketed; // skillId, runeId
        public static event Action<string, string> OnRuneRemoved; // skillId, runeId

        // World Events
        public static event Action<string> OnZoneEntered; // zoneId
        public static event Action<string> OnZoneExited; // zoneId
        public static event Action<string> OnWaypointDiscovered; // waypointId
        public static event Action<string> OnQuestUpdated; // questId
        public static event Action<string> OnQuestCompleted; // questId

        // Multiplayer Events
        public static event Action<int> OnPlayerConnected; // playerId
        public static event Action<int> OnPlayerDisconnected; // playerId

        // UI Events
        public static event Action<string> OnNotification; // message
        public static event Action<bool> OnInventoryToggled; // isOpen
        public static event Action<bool> OnSkillTreeToggled; // isOpen

        // Raise Methods

        public static void RaiseGameStateChanged(GameState oldState, GameState newState)
            => OnGameStateChanged?.Invoke(oldState, newState);

        public static void RaiseDamageDealt(GameObject attacker, GameObject target, float amount)
            => OnDamageDealt?.Invoke(attacker, target, amount);

        public static void RaiseEntityKilled(GameObject killer, GameObject victim)
            => OnEntityKilled?.Invoke(killer, victim);

        public static void RaiseEntityHealed(GameObject target, float amount)
            => OnEntityHealed?.Invoke(target, amount);

        public static void RaiseSkillUsed(GameObject caster, string skillId)
            => OnSkillUsed?.Invoke(caster, skillId);

        public static void RaiseStatusEffectChanged(GameObject target, string effectId, bool applied)
            => OnStatusEffectChanged?.Invoke(target, effectId, applied);

        public static void RaiseItemPickedUp(GameObject player, ItemInstanceData item)
            => OnItemPickedUp?.Invoke(player, item);

        public static void RaiseItemDropped(GameObject source, ItemInstanceData item)
            => OnItemDropped?.Invoke(source, item);

        public static void RaiseItemEquipped(ItemInstanceData item, int slotIndex)
            => OnItemEquipped?.Invoke(item, slotIndex);

        public static void RaiseItemUnequipped(ItemInstanceData item, int slotIndex)
            => OnItemUnequipped?.Invoke(item, slotIndex);

        public static void RaisePlayerLevelUp(int newLevel)
            => OnPlayerLevelUp?.Invoke(newLevel);

        public static void RaisePlayerExperienceGained(float amount)
            => OnPlayerExperienceGained?.Invoke(amount);

        public static void RaiseSkillPointAllocated(string skillId, int newRank)
            => OnSkillPointAllocated?.Invoke(skillId, newRank);

        public static void RaiseRuneSocketed(string skillId, string runeId)
            => OnRuneSocketed?.Invoke(skillId, runeId);

        public static void RaiseRuneRemoved(string skillId, string runeId)
            => OnRuneRemoved?.Invoke(skillId, runeId);

        public static void RaiseZoneEntered(string zoneId)
            => OnZoneEntered?.Invoke(zoneId);

        public static void RaiseZoneExited(string zoneId)
            => OnZoneExited?.Invoke(zoneId);

        public static void RaiseWaypointDiscovered(string waypointId)
            => OnWaypointDiscovered?.Invoke(waypointId);

        public static void RaiseQuestUpdated(string questId)
            => OnQuestUpdated?.Invoke(questId);

        public static void RaiseQuestCompleted(string questId)
            => OnQuestCompleted?.Invoke(questId);

        public static void RaisePlayerConnected(int playerId)
            => OnPlayerConnected?.Invoke(playerId);

        public static void RaisePlayerDisconnected(int playerId)
            => OnPlayerDisconnected?.Invoke(playerId);

        public static void RaiseNotification(string message)
            => OnNotification?.Invoke(message);

        public static void RaiseInventoryToggled(bool isOpen)
            => OnInventoryToggled?.Invoke(isOpen);

        public static void RaiseSkillTreeToggled(bool isOpen)
            => OnSkillTreeToggled?.Invoke(isOpen);

        /// <summary>
        /// Clears all event subscriptions. Call on scene unload to prevent memory leaks.
        /// </summary>
        public static void ClearAll()
        {
            OnGameStateChanged = null;
            OnDamageDealt = null;
            OnEntityKilled = null;
            OnEntityHealed = null;
            OnSkillUsed = null;
            OnStatusEffectChanged = null;
            OnItemPickedUp = null;
            OnItemDropped = null;
            OnItemEquipped = null;
            OnItemUnequipped = null;
            OnPlayerLevelUp = null;
            OnPlayerExperienceGained = null;
            OnSkillPointAllocated = null;
            OnRuneSocketed = null;
            OnRuneRemoved = null;
            OnZoneEntered = null;
            OnZoneExited = null;
            OnWaypointDiscovered = null;
            OnQuestUpdated = null;
            OnQuestCompleted = null;
            OnPlayerConnected = null;
            OnPlayerDisconnected = null;
            OnNotification = null;
            OnInventoryToggled = null;
            OnSkillTreeToggled = null;
        }
    }

    /// <summary>
    /// Forward declaration for ItemInstanceData used in events.
    /// Full implementation in Scripts/Items/ItemInstance.cs
    /// </summary>
    public class ItemInstanceData
    {
        public string Guid;
        public string BaseDefinitionId;
    }
}
