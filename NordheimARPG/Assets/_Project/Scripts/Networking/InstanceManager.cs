using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Networking
{
    /// <summary>
    /// Manages zone instances: creates/destroys instances, handles player transfers.
    /// Town: max 50 players, Combat zones: max 6, Dungeons: max 4 (party).
    /// New instances spin up when capacity is reached.
    /// </summary>
    public class InstanceManager : MonoBehaviour
    {
        public static InstanceManager Instance { get; private set; }

        private readonly Dictionary<string, List<ZoneInstance>> activeInstances
            = new Dictionary<string, List<ZoneInstance>>();

        public event System.Action<string, int> OnPlayerJoinedInstance; // zoneId, instanceId
        public event System.Action<string, int> OnPlayerLeftInstance; // zoneId, instanceId
        public event System.Action<string> OnInstanceCreated; // instanceKey

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        /// <summary>
        /// Request to join a zone. Returns the instance to connect to.
        /// Creates a new instance if all existing ones are full.
        /// </summary>
        public ZoneInstance RequestJoinZone(string zoneId, ZoneType type, int playerId)
        {
            int maxPlayers = GetMaxPlayersForType(type);

            if (!activeInstances.ContainsKey(zoneId))
                activeInstances[zoneId] = new List<ZoneInstance>();

            // Find an instance with room
            foreach (var instance in activeInstances[zoneId])
            {
                if (instance.PlayerCount < maxPlayers)
                {
                    instance.AddPlayer(playerId);
                    OnPlayerJoinedInstance?.Invoke(zoneId, instance.InstanceId);
                    return instance;
                }
            }

            // All full - create new instance
            var newInstance = CreateInstance(zoneId, type);
            newInstance.AddPlayer(playerId);
            OnPlayerJoinedInstance?.Invoke(zoneId, newInstance.InstanceId);
            return newInstance;
        }

        /// <summary>
        /// Create a new instance for a specific party (dungeons).
        /// </summary>
        public ZoneInstance CreatePartyInstance(string zoneId, int[] partyPlayerIds)
        {
            var instance = CreateInstance(zoneId, ZoneType.Dungeon);
            foreach (var playerId in partyPlayerIds)
            {
                instance.AddPlayer(playerId);
            }
            return instance;
        }

        public void LeaveInstance(string zoneId, int instanceId, int playerId)
        {
            if (!activeInstances.ContainsKey(zoneId)) return;

            var instance = activeInstances[zoneId].Find(i => i.InstanceId == instanceId);
            if (instance == null) return;

            instance.RemovePlayer(playerId);
            OnPlayerLeftInstance?.Invoke(zoneId, instanceId);

            // Cleanup empty instances
            if (instance.PlayerCount <= 0)
            {
                activeInstances[zoneId].Remove(instance);
                Debug.Log($"[Instance] Destroyed empty instance {zoneId}#{instanceId}");
            }
        }

        private ZoneInstance CreateInstance(string zoneId, ZoneType type)
        {
            int instanceId = GenerateInstanceId();
            var instance = new ZoneInstance
            {
                InstanceId = instanceId,
                ZoneId = zoneId,
                Type = type,
                MaxPlayers = GetMaxPlayersForType(type)
            };

            activeInstances[zoneId].Add(instance);
            OnInstanceCreated?.Invoke($"{zoneId}#{instanceId}");

            Debug.Log($"[Instance] Created new {type} instance: {zoneId}#{instanceId}");
            return instance;
        }

        private int GetMaxPlayersForType(ZoneType type) => type switch
        {
            ZoneType.Town => GameConstants.Network.TownMaxPlayers,
            ZoneType.CombatZone => GameConstants.Network.CombatZoneMaxPlayers,
            ZoneType.Dungeon => GameConstants.Network.DungeonMaxPlayers,
            ZoneType.PvPArena => GameConstants.Network.CombatZoneMaxPlayers,
            _ => GameConstants.Network.CombatZoneMaxPlayers
        };

        private int nextInstanceId = 1;
        private int GenerateInstanceId() => nextInstanceId++;

        public int GetActiveInstanceCount(string zoneId)
        {
            return activeInstances.ContainsKey(zoneId) ? activeInstances[zoneId].Count : 0;
        }

        public int GetTotalPlayerCount()
        {
            int total = 0;
            foreach (var kvp in activeInstances)
                foreach (var inst in kvp.Value)
                    total += inst.PlayerCount;
            return total;
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }

    [System.Serializable]
    public class ZoneInstance
    {
        public int InstanceId;
        public string ZoneId;
        public ZoneType Type;
        public int MaxPlayers;
        public List<int> PlayerIds = new List<int>();
        public int PlayerCount => PlayerIds.Count;

        public void AddPlayer(int playerId)
        {
            if (!PlayerIds.Contains(playerId))
                PlayerIds.Add(playerId);
        }

        public void RemovePlayer(int playerId)
        {
            PlayerIds.Remove(playerId);
        }
    }

    public enum ZoneType
    {
        Town,
        CombatZone,
        Dungeon,
        PvPArena,
        Endgame
    }
}
