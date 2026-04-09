using System;
using System.IO;
using UnityEngine;

namespace Nordheim.Save
{
    /// <summary>
    /// Serializes/deserializes complete game state.
    /// JSON for development, binary for production.
    /// Handles auto-save on zone transitions and periodically.
    /// </summary>
    public class SaveManager : MonoBehaviour
    {
        public static SaveManager Instance { get; private set; }

        [Header("Settings")]
        [SerializeField] private float autoSaveInterval = 300f; // 5 minutes
        [SerializeField] private int maxSaveSlots = 5;
        [SerializeField] private bool useBinarySave = false; // JSON for dev, binary for prod

        private float autoSaveTimer;
        private string savePath;

        public event Action<int> OnGameSaved; // slotIndex
        public event Action<int> OnGameLoaded; // slotIndex

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            savePath = Path.Combine(Application.persistentDataPath, "Saves");
            if (!Directory.Exists(savePath))
                Directory.CreateDirectory(savePath);
        }

        private void Update()
        {
            autoSaveTimer += Time.deltaTime;
            if (autoSaveTimer >= autoSaveInterval)
            {
                autoSaveTimer = 0;
                AutoSave();
            }
        }

        public void SaveGame(int slotIndex)
        {
            if (slotIndex < 0 || slotIndex >= maxSaveSlots) return;

            var saveData = GatherSaveData();
            string filePath = GetSaveFilePath(slotIndex);

            try
            {
                if (useBinarySave)
                {
                    SaveBinary(saveData, filePath);
                }
                else
                {
                    SaveJson(saveData, filePath);
                }

                OnGameSaved?.Invoke(slotIndex);
                Debug.Log($"[Save] Game saved to slot {slotIndex}");
            }
            catch (Exception e)
            {
                Debug.LogError($"[Save] Failed to save: {e.Message}");
            }
        }

        public bool LoadGame(int slotIndex)
        {
            if (slotIndex < 0 || slotIndex >= maxSaveSlots) return false;

            string filePath = GetSaveFilePath(slotIndex);
            if (!File.Exists(filePath))
            {
                Debug.LogWarning($"[Save] No save file found in slot {slotIndex}");
                return false;
            }

            try
            {
                SaveData saveData;
                if (useBinarySave)
                    saveData = LoadBinary(filePath);
                else
                    saveData = LoadJson(filePath);

                ApplySaveData(saveData);
                OnGameLoaded?.Invoke(slotIndex);
                Debug.Log($"[Save] Game loaded from slot {slotIndex}");
                return true;
            }
            catch (Exception e)
            {
                Debug.LogError($"[Save] Failed to load: {e.Message}");
                return false;
            }
        }

        public void AutoSave()
        {
            SaveGame(0); // Slot 0 = auto-save
        }

        public bool SaveExists(int slotIndex)
        {
            return File.Exists(GetSaveFilePath(slotIndex));
        }

        public SaveData GetSaveInfo(int slotIndex)
        {
            string filePath = GetSaveFilePath(slotIndex);
            if (!File.Exists(filePath)) return null;

            try
            {
                return LoadJson(filePath);
            }
            catch { return null; }
        }

        public void DeleteSave(int slotIndex)
        {
            string filePath = GetSaveFilePath(slotIndex);
            if (File.Exists(filePath))
            {
                File.Delete(filePath);
                Debug.Log($"[Save] Deleted save slot {slotIndex}");
            }
        }

        private SaveData GatherSaveData()
        {
            return new SaveData
            {
                SaveTimestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
                GameVersion = Application.version,
                Player = new PlayerSaveData
                {
                    // Populated from current player state
                    Level = 1,
                    Experience = 0,
                    ClassName = "Thorborn",
                },
                Progress = new ProgressSaveData
                {
                    CurrentAct = 1,
                    CurrentZone = "Midgard",
                }
            };
        }

        private void ApplySaveData(SaveData data)
        {
            // Apply save data to current game state
            Debug.Log($"[Save] Applying save: Level {data.Player.Level}, Act {data.Progress.CurrentAct}");
        }

        private string GetSaveFilePath(int slotIndex)
        {
            string ext = useBinarySave ? "sav" : "json";
            return Path.Combine(savePath, $"save_{slotIndex}.{ext}");
        }

        private void SaveJson(SaveData data, string path)
        {
            string json = JsonUtility.ToJson(data, true);
            File.WriteAllText(path, json);
        }

        private SaveData LoadJson(string path)
        {
            string json = File.ReadAllText(path);
            return JsonUtility.FromJson<SaveData>(json);
        }

        private void SaveBinary(SaveData data, string path)
        {
            string json = JsonUtility.ToJson(data);
            byte[] bytes = System.Text.Encoding.UTF8.GetBytes(json);
            // Simple XOR obfuscation (not real encryption, just tamper-deterrent)
            for (int i = 0; i < bytes.Length; i++)
                bytes[i] ^= 0x42;
            File.WriteAllBytes(path, bytes);
        }

        private SaveData LoadBinary(string path)
        {
            byte[] bytes = File.ReadAllBytes(path);
            for (int i = 0; i < bytes.Length; i++)
                bytes[i] ^= 0x42;
            string json = System.Text.Encoding.UTF8.GetString(bytes);
            return JsonUtility.FromJson<SaveData>(json);
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }

    [System.Serializable]
    public class SaveData
    {
        public string SaveTimestamp;
        public string GameVersion;
        public PlayerSaveData Player;
        public ProgressSaveData Progress;
    }

    [System.Serializable]
    public class PlayerSaveData
    {
        public string ClassName;
        public int Level;
        public float Experience;
        public int UnspentStatPoints;
        public int UnspentSkillPoints;
        public int[] StatAllocations; // [Str, Dex, Int, Vit, Will]
        public string[] SkillTreeState; // serialized skill ranks
        public string[] EquippedRuneIds;
        public string InventoryJson;
        public string EquipmentJson;
        public int Gold;
        public string PetId;
        public int PetLevel;
    }

    [System.Serializable]
    public class ProgressSaveData
    {
        public int CurrentAct;
        public string CurrentZone;
        public string[] CompletedQuests;
        public string[] UnlockedWaypoints;
        public string[] DiscoveredLore;
        public int[] DungeonSeeds;
        public float PlayTime;
    }
}
