using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;

namespace Nordheim.ProceduralGen
{
    /// <summary>
    /// Orchestrator for procedural dungeon generation.
    /// Takes a BiomeDefinition + difficulty + seed, produces a complete playable dungeon.
    /// </summary>
    public class DungeonGenerator : MonoBehaviour
    {
        public static DungeonGenerator Instance { get; private set; }

        [Header("Generation Settings")]
        [SerializeField] private int minRooms = GameConstants.ProceduralGen.MinRooms;
        [SerializeField] private int maxRooms = GameConstants.ProceduralGen.MaxRooms;
        [SerializeField] private Vector2Int dungeonSize = new Vector2Int(100, 100);
        [SerializeField] private float tileSize = 1f;

        [Header("Room Templates")]
        [SerializeField] private GameObject[] startRoomPrefabs;
        [SerializeField] private GameObject[] normalRoomPrefabs;
        [SerializeField] private GameObject[] treasureRoomPrefabs;
        [SerializeField] private GameObject[] bossRoomPrefabs;
        [SerializeField] private GameObject corridorPrefab;

        private DungeonData currentDungeon;

        public event System.Action<DungeonData> OnDungeonGenerated;
        public DungeonData CurrentDungeon => currentDungeon;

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
        /// Generate a complete dungeon from a seed.
        /// Deterministic: same seed always produces the same dungeon.
        /// </summary>
        public DungeonData Generate(int seed, int difficulty = 1)
        {
            Random.InitState(seed);

            var dungeon = new DungeonData
            {
                Seed = seed,
                Difficulty = difficulty,
                Rooms = new List<RoomData>()
            };

            // Step 1: Generate layout using BSP
            var layout = LayoutGenerator.GenerateBSP(
                dungeonSize.x, dungeonSize.y,
                minRooms, maxRooms);

            // Step 2: Assign room types
            AssignRoomTypes(layout.Rooms);

            // Step 3: Create rooms
            foreach (var room in layout.Rooms)
            {
                dungeon.Rooms.Add(room);
            }

            // Step 4: Connect rooms with corridors
            dungeon.Corridors = layout.Corridors;

            // Step 5: Set spawn position (center of start room)
            var startRoom = dungeon.Rooms.Find(r => r.Type == RoomType.Start);
            if (startRoom != null)
            {
                dungeon.SpawnPosition = startRoom.Center;
            }

            currentDungeon = dungeon;
            OnDungeonGenerated?.Invoke(dungeon);

            Debug.Log($"[DungeonGen] Generated dungeon: Seed={seed}, Rooms={dungeon.Rooms.Count}");
            return dungeon;
        }

        /// <summary>
        /// Instantiate the dungeon in the scene from DungeonData.
        /// </summary>
        public void BuildDungeon(DungeonData dungeon)
        {
            var parent = new GameObject("GeneratedDungeon");

            foreach (var room in dungeon.Rooms)
            {
                GameObject prefab = GetRoomPrefab(room.Type);
                if (prefab != null)
                {
                    var roomObj = Instantiate(prefab, new Vector3(room.X * tileSize, 0, room.Y * tileSize), Quaternion.identity, parent.transform);
                    roomObj.name = $"Room_{room.Type}_{room.X}_{room.Y}";
                    room.Instance = roomObj;

                    // Scale to match room size
                    roomObj.transform.localScale = new Vector3(room.Width * tileSize, 1, room.Height * tileSize);
                }
            }

            // Build corridors
            if (corridorPrefab != null)
            {
                foreach (var corridor in dungeon.Corridors)
                {
                    BuildCorridor(corridor, parent.transform);
                }
            }

            // Bake NavMesh at runtime
            BakeNavMesh(parent);
        }

        private void AssignRoomTypes(List<RoomData> rooms)
        {
            if (rooms.Count == 0) return;

            // First room = start
            rooms[0].Type = RoomType.Start;

            // Last room = boss
            rooms[rooms.Count - 1].Type = RoomType.Boss;

            // Random treasure rooms (20% chance for middle rooms)
            for (int i = 1; i < rooms.Count - 1; i++)
            {
                rooms[i].Type = Random.value < 0.2f ? RoomType.Treasure : RoomType.Normal;
            }
        }

        private GameObject GetRoomPrefab(RoomType type)
        {
            GameObject[] pool = type switch
            {
                RoomType.Start => startRoomPrefabs,
                RoomType.Boss => bossRoomPrefabs,
                RoomType.Treasure => treasureRoomPrefabs,
                _ => normalRoomPrefabs
            };

            if (pool == null || pool.Length == 0) return null;
            return pool[Random.Range(0, pool.Length)];
        }

        private void BuildCorridor(CorridorData corridor, Transform parent)
        {
            Vector3 start = new Vector3(corridor.StartX * tileSize, 0, corridor.StartY * tileSize);
            Vector3 end = new Vector3(corridor.EndX * tileSize, 0, corridor.EndY * tileSize);
            Vector3 mid = (start + end) * 0.5f;

            var obj = Instantiate(corridorPrefab, mid, Quaternion.identity, parent);
            obj.name = "Corridor";

            Vector3 dir = end - start;
            float length = dir.magnitude;
            obj.transform.rotation = Quaternion.LookRotation(dir.normalized);
            obj.transform.localScale = new Vector3(
                GameConstants.ProceduralGen.CorridorWidth * tileSize,
                1,
                length);
        }

        private void BakeNavMesh(GameObject dungeonRoot)
        {
            // Runtime NavMesh baking requires Unity NavMesh Components package
            // NavMeshSurface component would be on the dungeonRoot
            var surface = dungeonRoot.AddComponent<UnityEngine.AI.NavMeshSurface>();
            if (surface != null)
            {
                surface.BuildNavMesh();
                Debug.Log("[DungeonGen] NavMesh baked for dungeon.");
            }
        }

        public void ClearDungeon()
        {
            var existing = GameObject.Find("GeneratedDungeon");
            if (existing != null)
                Destroy(existing);
            currentDungeon = null;
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }

    // === DATA STRUCTURES ===

    [System.Serializable]
    public class DungeonData
    {
        public int Seed;
        public int Difficulty;
        public List<RoomData> Rooms;
        public List<CorridorData> Corridors;
        public Vector3 SpawnPosition;
    }

    [System.Serializable]
    public class RoomData
    {
        public int X, Y, Width, Height;
        public RoomType Type;
        public Vector3 Center => new Vector3(X + Width * 0.5f, 0, Y + Height * 0.5f);
        [System.NonSerialized] public GameObject Instance;
    }

    [System.Serializable]
    public class CorridorData
    {
        public int StartX, StartY;
        public int EndX, EndY;
    }

    public enum RoomType
    {
        Start,
        Normal,
        Treasure,
        Boss,
        Secret
    }
}
