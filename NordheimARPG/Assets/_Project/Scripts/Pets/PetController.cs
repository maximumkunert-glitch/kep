using UnityEngine;
using UnityEngine.AI;
using Nordheim.Core;
using Nordheim.Items;

namespace Nordheim.Pets
{
    /// <summary>
    /// Pet follow behavior, auto-loot pickup within radius, pet inventory.
    /// Pets follow the player and automatically pick up nearby item drops.
    /// Like Torchlight: pets can be sent to town to sell junk items.
    /// </summary>
    [RequireComponent(typeof(NavMeshAgent))]
    public class PetController : MonoBehaviour
    {
        [Header("Pet Info")]
        [SerializeField] private string petId;
        [SerializeField] private string petName;
        [SerializeField] private PetType petType;

        [Header("Follow Behavior")]
        [SerializeField] private Transform owner;
        [SerializeField] private float followDistance = 3f;
        [SerializeField] private float teleportDistance = 20f;
        [SerializeField] private float moveSpeed = 6f;

        [Header("Loot Pickup")]
        [SerializeField] private float pickupRadius = 4f;
        [SerializeField] private float pickupInterval = 0.5f;
        [SerializeField] private int maxInventorySlots = 8;
        [SerializeField] private LayerMask itemPickupLayer;

        [Header("Send to Town")]
        [SerializeField] private float townTripDuration = 30f; // seconds

        private NavMeshAgent agent;
        private Animator animator;

        // Pet inventory
        private readonly System.Collections.Generic.List<ItemInstance> inventory
            = new System.Collections.Generic.List<ItemInstance>();

        // State
        private float pickupTimer;
        private bool isSentToTown;
        private float townReturnTimer;

        public string PetName => petName;
        public PetType Type => petType;
        public bool IsSentToTown => isSentToTown;
        public float TownReturnTime => isSentToTown ? townReturnTimer : 0;
        public int InventoryCount => inventory.Count;
        public int MaxInventory => maxInventorySlots;

        private static readonly int AnimSpeed = Animator.StringToHash("Speed");

        private void Awake()
        {
            agent = GetComponent<NavMeshAgent>();
            animator = GetComponentInChildren<Animator>();
            agent.speed = moveSpeed;
        }

        private void Update()
        {
            if (isSentToTown)
            {
                HandleTownTrip();
                return;
            }

            if (owner == null) return;

            FollowOwner();
            CheckForLoot();
            UpdateAnimation();
        }

        private void FollowOwner()
        {
            float distToOwner = Vector3.Distance(transform.position, owner.position);

            // Teleport if too far
            if (distToOwner > teleportDistance)
            {
                agent.Warp(owner.position - owner.forward * followDistance);
                return;
            }

            // Follow if outside follow distance
            if (distToOwner > followDistance)
            {
                Vector3 targetPos = owner.position - (owner.position - transform.position).normalized * followDistance;
                agent.isStopped = false;
                agent.SetDestination(targetPos);
            }
            else
            {
                agent.isStopped = true;
            }
        }

        private void CheckForLoot()
        {
            pickupTimer -= Time.deltaTime;
            if (pickupTimer > 0) return;
            pickupTimer = pickupInterval;

            if (inventory.Count >= maxInventorySlots) return;

            var colliders = Physics.OverlapSphere(transform.position, pickupRadius, itemPickupLayer);
            foreach (var col in colliders)
            {
                if (inventory.Count >= maxInventorySlots) break;

                var pickup = col.GetComponent<Loot.ItemPickup>();
                if (pickup != null && pickup.Item != null)
                {
                    inventory.Add(pickup.Item);
                    pickup.Pickup(owner.gameObject);
                    Debug.Log($"[Pet] {petName} picked up {pickup.Item.GetDisplayName()}");
                }
            }
        }

        /// <summary>
        /// Send pet to town to sell all items in its inventory.
        /// Pet disappears for townTripDuration seconds.
        /// </summary>
        public void SendToTown()
        {
            if (isSentToTown) return;
            if (inventory.Count == 0)
            {
                Debug.Log($"[Pet] {petName}'s inventory is empty.");
                return;
            }

            isSentToTown = true;
            townReturnTimer = townTripDuration;
            gameObject.SetActive(false);

            // Calculate gold from selling
            int totalGold = 0;
            foreach (var item in inventory)
            {
                totalGold += item.GetGoldValue();
            }

            Debug.Log($"[Pet] {petName} sent to town to sell {inventory.Count} items for ~{totalGold} gold.");
        }

        private void HandleTownTrip()
        {
            townReturnTimer -= Time.unscaledDeltaTime;
            if (townReturnTimer <= 0)
            {
                ReturnFromTown();
            }
        }

        private void ReturnFromTown()
        {
            isSentToTown = false;

            // Calculate and give gold
            int totalGold = 0;
            foreach (var item in inventory)
            {
                totalGold += item.GetGoldValue();
            }

            inventory.Clear();
            gameObject.SetActive(true);

            if (owner != null)
            {
                agent.Warp(owner.position - owner.forward * followDistance);
            }

            Debug.Log($"[Pet] {petName} returned from town! Earned {totalGold} gold.");
            GameEventBus.RaiseNotification($"{petName} ist zurueck! {totalGold} Gold verdient.");
        }

        public void SetOwner(Transform newOwner)
        {
            owner = newOwner;
        }

        public System.Collections.Generic.List<ItemInstance> GetInventory()
        {
            return new System.Collections.Generic.List<ItemInstance>(inventory);
        }

        public void ClearInventory()
        {
            inventory.Clear();
        }

        private void UpdateAnimation()
        {
            if (animator == null) return;
            float speed = agent.velocity.magnitude / Mathf.Max(agent.speed, 0.01f);
            animator.SetFloat(AnimSpeed, speed);
        }

        private void OnDrawGizmosSelected()
        {
            Gizmos.color = Color.green;
            Gizmos.DrawWireSphere(transform.position, pickupRadius);
        }
    }

    public enum PetType
    {
        Raven,  // Flying, faster pickup radius
        Wolf    // Ground, can carry more items
    }
}
