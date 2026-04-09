using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Items;

namespace Nordheim.Loot
{
    /// <summary>
    /// ScriptableObject defining a loot table: weighted list of possible drops.
    /// </summary>
    [CreateAssetMenu(fileName = "NewLootTable", menuName = "Nordheim/Loot Table")]
    public class LootTableDefinition : ScriptableObject
    {
        public string TableId;
        public LootTableEntry[] Entries;
        public int MinDrops = 0;
        public int MaxDrops = 3;
        public int GuaranteedGold = 10;
        public float GoldVariance = 0.3f;

        [Header("Rarity Override (optional)")]
        public bool OverrideRarityWeights;
        public float NormalWeight = 60f;
        public float MagicWeight = 25f;
        public float RareWeight = 10f;
        public float UniqueWeight = 4f;
        public float LegendaryWeight = 1f;
    }

    [System.Serializable]
    public class LootTableEntry
    {
        public string ItemDefinitionId; // null = empty (no drop)
        public float Weight = 1f;
        public int MinQuantity = 1;
        public int MaxQuantity = 1;
        public int MinPlayerLevel;
        public int MaxPlayerLevel = 100;
    }

    /// <summary>
    /// Component on enemies. On death, queries LootGenerator and spawns ItemPickup prefabs.
    /// </summary>
    [RequireComponent(typeof(CharacterStats))]
    public class LootDropper : MonoBehaviour
    {
        [Header("Loot Settings")]
        [SerializeField] private LootTableDefinition lootTable;
        [SerializeField] private GameObject itemPickupPrefab;
        [SerializeField] private float dropSpreadRadius = 1.5f;
        [SerializeField] private int bonusItemLevel; // added to enemy level for item generation

        [Header("Boss Drop Overrides")]
        [SerializeField] private bool isBoss;
        [SerializeField] private int bossMinDrops = 3;
        [SerializeField] private int bossMaxDrops = 8;
        [SerializeField] private string[] guaranteedDropIds; // specific items always dropped

        private CharacterStats stats;

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
        }

        private void OnEnable()
        {
            GameEventBus.OnEntityKilled += HandleEntityKilled;
        }

        private void OnDisable()
        {
            GameEventBus.OnEntityKilled -= HandleEntityKilled;
        }

        private void HandleEntityKilled(GameObject killer, GameObject victim)
        {
            if (victim != gameObject) return;
            DropLoot(killer);
        }

        public void DropLoot(GameObject killer)
        {
            if (lootTable == null || LootGenerator.Instance == null) return;

            var killerStats = killer?.GetComponent<CharacterStats>();
            float magicFind = killerStats?.MagicFind.Value ?? 1f;
            int itemLevel = stats.Level + bonusItemLevel;

            // Determine number of drops
            int numDrops;
            if (isBoss)
                numDrops = Random.Range(bossMinDrops, bossMaxDrops + 1);
            else
                numDrops = Random.Range(lootTable.MinDrops, lootTable.MaxDrops + 1);

            // Generate guaranteed drops
            if (guaranteedDropIds != null)
            {
                foreach (var itemId in guaranteedDropIds)
                {
                    if (string.IsNullOrEmpty(itemId)) continue;
                    var item = LootGenerator.Instance.GenerateItem(itemLevel, magicFind);
                    if (item != null)
                        SpawnItemPickup(item);
                }
            }

            // Generate random drops
            for (int i = 0; i < numDrops; i++)
            {
                var item = LootGenerator.Instance.GenerateItem(itemLevel, magicFind);
                if (item != null)
                    SpawnItemPickup(item);
            }

            // Drop gold
            if (lootTable.GuaranteedGold > 0)
            {
                float goldVariance = 1f + Random.Range(-lootTable.GoldVariance, lootTable.GoldVariance);
                int goldAmount = Mathf.RoundToInt(lootTable.GuaranteedGold * goldVariance * (1 + stats.Level * 0.1f));
                DropGold(goldAmount);
            }
        }

        private void SpawnItemPickup(ItemInstance item)
        {
            if (itemPickupPrefab == null) return;

            Vector3 dropPosition = transform.position + Random.insideUnitSphere * dropSpreadRadius;
            dropPosition.y = transform.position.y;

            var pickup = Instantiate(itemPickupPrefab, dropPosition, Quaternion.identity);
            var pickupComponent = pickup.GetComponent<ItemPickup>();
            if (pickupComponent != null)
            {
                pickupComponent.Initialize(item);
            }

            var eventData = new ItemInstanceData
            {
                Guid = item.Guid,
                BaseDefinitionId = item.BaseDefinitionId
            };
            GameEventBus.RaiseItemDropped(gameObject, eventData);
        }

        private void DropGold(int amount)
        {
            // Gold drop implementation - could be a special item pickup or direct currency add
            Debug.Log($"[LootDropper] Dropped {amount} Gold");
        }
    }

    /// <summary>
    /// Component on ground item pickups. Players interact to pick up.
    /// </summary>
    public class ItemPickup : MonoBehaviour
    {
        [Header("Display")]
        [SerializeField] private TextMesh nameLabel;
        [SerializeField] private float bobSpeed = 2f;
        [SerializeField] private float bobHeight = 0.2f;
        [SerializeField] private float autoPickupRadius = 1.5f;
        [SerializeField] private float despawnTime = 300f; // 5 minutes

        public ItemInstance Item { get; private set; }

        private Vector3 startPosition;
        private float spawnTime;

        public void Initialize(ItemInstance item)
        {
            Item = item;
            startPosition = transform.position;
            spawnTime = Time.time;

            // Update visual
            if (nameLabel != null)
            {
                nameLabel.text = item.GetDisplayName();
                nameLabel.color = item.GetRarityColor();
            }
        }

        private void Update()
        {
            // Bob animation
            float bob = Mathf.Sin(Time.time * bobSpeed) * bobHeight;
            transform.position = startPosition + Vector3.up * bob;

            // Despawn check
            if (Time.time - spawnTime > despawnTime)
            {
                Destroy(gameObject);
            }
        }

        private void OnTriggerEnter(Collider other)
        {
            if (!other.CompareTag(GameConstants.Tags.Player)) return;

            // Auto-pickup for pets would trigger here
            // For manual pickup, player uses interact key near the item
        }

        public void Pickup(GameObject player)
        {
            if (Item == null) return;

            var eventData = new ItemInstanceData
            {
                Guid = Item.Guid,
                BaseDefinitionId = Item.BaseDefinitionId
            };
            GameEventBus.RaiseItemPickedUp(player, eventData);

            Destroy(gameObject);
        }
    }
}
