using System.Collections.Generic;
using UnityEngine;

namespace Nordheim.Core
{
    /// <summary>
    /// Generic object pool for frequently spawned/destroyed objects
    /// (projectiles, VFX, damage numbers, enemies).
    /// </summary>
    public class ObjectPoolManager : MonoBehaviour
    {
        public static ObjectPoolManager Instance { get; private set; }

        private readonly Dictionary<string, Pool> pools = new Dictionary<string, Pool>();

        [System.Serializable]
        public class PoolConfig
        {
            public string poolId;
            public GameObject prefab;
            public int initialSize = 10;
            public int maxSize = 50;
            public bool expandable = true;
        }

        [SerializeField] private PoolConfig[] prewarmedPools;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }

            Instance = this;
            DontDestroyOnLoad(gameObject);

            if (prewarmedPools != null)
            {
                foreach (var config in prewarmedPools)
                {
                    CreatePool(config.poolId, config.prefab, config.initialSize, config.maxSize, config.expandable);
                }
            }
        }

        public void CreatePool(string poolId, GameObject prefab, int initialSize = 10, int maxSize = 50, bool expandable = true)
        {
            if (pools.ContainsKey(poolId))
            {
                Debug.LogWarning($"[ObjectPool] Pool '{poolId}' already exists.");
                return;
            }

            var poolParent = new GameObject($"Pool_{poolId}");
            poolParent.transform.SetParent(transform);

            var pool = new Pool(prefab, poolParent.transform, initialSize, maxSize, expandable);
            pools[poolId] = pool;
        }

        public GameObject Spawn(string poolId, Vector3 position, Quaternion rotation)
        {
            if (!pools.TryGetValue(poolId, out var pool))
            {
                Debug.LogError($"[ObjectPool] Pool '{poolId}' not found.");
                return null;
            }

            return pool.Get(position, rotation);
        }

        public void Despawn(string poolId, GameObject obj)
        {
            if (!pools.TryGetValue(poolId, out var pool))
            {
                Debug.LogWarning($"[ObjectPool] Pool '{poolId}' not found. Destroying object.");
                Destroy(obj);
                return;
            }

            pool.Return(obj);
        }

        public void DespawnAfterDelay(string poolId, GameObject obj, float delay)
        {
            StartCoroutine(DespawnCoroutine(poolId, obj, delay));
        }

        private System.Collections.IEnumerator DespawnCoroutine(string poolId, GameObject obj, float delay)
        {
            yield return new WaitForSeconds(delay);
            if (obj != null)
                Despawn(poolId, obj);
        }

        public void ClearPool(string poolId)
        {
            if (pools.TryGetValue(poolId, out var pool))
            {
                pool.Clear();
                pools.Remove(poolId);
            }
        }

        private class Pool
        {
            private readonly GameObject prefab;
            private readonly Transform parent;
            private readonly Queue<GameObject> available;
            private readonly int maxSize;
            private readonly bool expandable;
            private int totalCreated;

            public Pool(GameObject prefab, Transform parent, int initialSize, int maxSize, bool expandable)
            {
                this.prefab = prefab;
                this.parent = parent;
                this.maxSize = maxSize;
                this.expandable = expandable;
                available = new Queue<GameObject>(initialSize);

                for (int i = 0; i < initialSize; i++)
                {
                    CreateInstance();
                }
            }

            private GameObject CreateInstance()
            {
                var obj = Instantiate(prefab, parent);
                obj.SetActive(false);
                available.Enqueue(obj);
                totalCreated++;
                return obj;
            }

            public GameObject Get(Vector3 position, Quaternion rotation)
            {
                GameObject obj = null;

                // Find an available inactive object
                while (available.Count > 0)
                {
                    obj = available.Dequeue();
                    if (obj != null) break;
                }

                // Create new if none available
                if (obj == null)
                {
                    if (!expandable && totalCreated >= maxSize)
                    {
                        Debug.LogWarning($"[ObjectPool] Pool for '{prefab.name}' is at max capacity ({maxSize}).");
                        return null;
                    }
                    obj = Instantiate(prefab, parent);
                    totalCreated++;
                }

                obj.transform.SetPositionAndRotation(position, rotation);
                obj.SetActive(true);
                return obj;
            }

            public void Return(GameObject obj)
            {
                obj.SetActive(false);
                obj.transform.SetParent(parent);
                available.Enqueue(obj);
            }

            public void Clear()
            {
                while (available.Count > 0)
                {
                    var obj = available.Dequeue();
                    if (obj != null) Destroy(obj);
                }
            }
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
