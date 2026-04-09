using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Items;

namespace Nordheim.Inventory
{
    /// <summary>
    /// Grid-based inventory system. Supports item placement, movement, stacking.
    /// Items occupy grid cells based on their size (1x1, 1x2, 2x2 etc.).
    /// </summary>
    public class InventoryManager : MonoBehaviour
    {
        [Header("Grid Settings")]
        [SerializeField] private int gridWidth = GameConstants.Inventory.GridWidth;
        [SerializeField] private int gridHeight = GameConstants.Inventory.GridHeight;

        // Grid: each cell references the ItemInstance GUID occupying it (or null)
        private string[,] grid;
        private readonly Dictionary<string, InventorySlot> items = new Dictionary<string, InventorySlot>();

        public event Action OnInventoryChanged;
        public event Action<ItemInstance> OnItemAdded;
        public event Action<ItemInstance> OnItemRemoved;

        public int Width => gridWidth;
        public int Height => gridHeight;
        public int ItemCount => items.Count;

        private void Awake()
        {
            grid = new string[gridWidth, gridHeight];
        }

        /// <summary>
        /// Try to add an item to the first available position.
        /// </summary>
        public bool AddItem(ItemInstance item)
        {
            int itemW = item.CachedDefinition?.GridWidth ?? 1;
            int itemH = item.CachedDefinition?.GridHeight ?? 1;

            // Find first available position
            for (int y = 0; y < gridHeight; y++)
            {
                for (int x = 0; x < gridWidth; x++)
                {
                    if (CanPlaceAt(x, y, itemW, itemH))
                    {
                        PlaceItem(item, x, y);
                        return true;
                    }
                }
            }

            return false; // Inventory full
        }

        /// <summary>
        /// Place item at a specific grid position.
        /// </summary>
        public bool PlaceItem(ItemInstance item, int x, int y)
        {
            int itemW = item.CachedDefinition?.GridWidth ?? 1;
            int itemH = item.CachedDefinition?.GridHeight ?? 1;

            if (!CanPlaceAt(x, y, itemW, itemH)) return false;

            // Remove from old position if already in inventory
            if (items.ContainsKey(item.Guid))
                RemoveItem(item.Guid);

            // Place in grid
            for (int ix = x; ix < x + itemW; ix++)
            {
                for (int iy = y; iy < y + itemH; iy++)
                {
                    grid[ix, iy] = item.Guid;
                }
            }

            items[item.Guid] = new InventorySlot
            {
                Item = item,
                GridX = x,
                GridY = y
            };

            OnItemAdded?.Invoke(item);
            OnInventoryChanged?.Invoke();
            return true;
        }

        public bool RemoveItem(string itemGuid)
        {
            if (!items.TryGetValue(itemGuid, out var slot)) return false;

            int itemW = slot.Item.CachedDefinition?.GridWidth ?? 1;
            int itemH = slot.Item.CachedDefinition?.GridHeight ?? 1;

            // Clear grid cells
            for (int ix = slot.GridX; ix < slot.GridX + itemW; ix++)
            {
                for (int iy = slot.GridY; iy < slot.GridY + itemH; iy++)
                {
                    if (ix < gridWidth && iy < gridHeight)
                        grid[ix, iy] = null;
                }
            }

            var item = slot.Item;
            items.Remove(itemGuid);

            OnItemRemoved?.Invoke(item);
            OnInventoryChanged?.Invoke();
            return true;
        }

        public bool CanPlaceAt(int x, int y, int width, int height)
        {
            if (x + width > gridWidth || y + height > gridHeight) return false;
            if (x < 0 || y < 0) return false;

            for (int ix = x; ix < x + width; ix++)
            {
                for (int iy = y; iy < y + height; iy++)
                {
                    if (grid[ix, iy] != null) return false;
                }
            }
            return true;
        }

        public ItemInstance GetItemAt(int x, int y)
        {
            if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) return null;
            string guid = grid[x, y];
            if (guid == null) return null;
            return items.TryGetValue(guid, out var slot) ? slot.Item : null;
        }

        public InventorySlot GetSlot(string itemGuid)
        {
            return items.TryGetValue(itemGuid, out var slot) ? slot : null;
        }

        public bool HasItem(string itemGuid)
        {
            return items.ContainsKey(itemGuid);
        }

        public bool IsFull()
        {
            // Check if there's space for at least a 1x1 item
            for (int y = 0; y < gridHeight; y++)
                for (int x = 0; x < gridWidth; x++)
                    if (grid[x, y] == null) return false;
            return true;
        }

        public List<ItemInstance> GetAllItems()
        {
            var result = new List<ItemInstance>();
            foreach (var slot in items.Values)
                result.Add(slot.Item);
            return result;
        }

        public void SortInventory()
        {
            var allItems = GetAllItems();

            // Sort by rarity (descending), then type, then name
            allItems.Sort((a, b) =>
            {
                int rarityCompare = b.Rarity.CompareTo(a.Rarity);
                if (rarityCompare != 0) return rarityCompare;
                return string.Compare(a.GetDisplayName(), b.GetDisplayName(), StringComparison.Ordinal);
            });

            // Clear grid
            grid = new string[gridWidth, gridHeight];
            items.Clear();

            // Re-place items
            foreach (var item in allItems)
            {
                AddItem(item);
            }

            OnInventoryChanged?.Invoke();
        }

        public void Clear()
        {
            grid = new string[gridWidth, gridHeight];
            items.Clear();
            OnInventoryChanged?.Invoke();
        }
    }

    [System.Serializable]
    public class InventorySlot
    {
        public ItemInstance Item;
        public int GridX;
        public int GridY;
    }
}
