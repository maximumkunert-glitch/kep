using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Networking
{
    /// <summary>
    /// Mirror NetworkManager extension: handles connections, instance management, player spawning.
    /// Designed to work with Mirror Networking when installed.
    /// For now, provides the interface and local-server fallback for single-player.
    /// </summary>
    public class NetworkGameManager : MonoBehaviour
    {
        public static NetworkGameManager Instance { get; private set; }

        [Header("Network Settings")]
        [SerializeField] private int maxConnections = GameConstants.Network.CombatZoneMaxPlayers;
        [SerializeField] private string serverAddress = "localhost";
        [SerializeField] private int serverPort = 7777;
        [SerializeField] private float tickRate = GameConstants.Network.NetworkTickRate;

        [Header("Player")]
        [SerializeField] private GameObject playerPrefab;

        public bool IsServer { get; private set; }
        public bool IsClient { get; private set; }
        public bool IsHost => IsServer && IsClient;
        public bool IsConnected { get; private set; }
        public int ConnectedPlayerCount { get; private set; }

        public event System.Action OnServerStarted;
        public event System.Action OnClientConnected;
        public event System.Action OnClientDisconnected;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        /// <summary>
        /// Start as host (server + client). Used for single-player and hosting.
        /// </summary>
        public void StartHost()
        {
            IsServer = true;
            IsClient = true;
            IsConnected = true;
            ConnectedPlayerCount = 1;

            OnServerStarted?.Invoke();
            OnClientConnected?.Invoke();

            Debug.Log("[Network] Started as Host (local)");

            // When Mirror is integrated:
            // NetworkManager.singleton.StartHost();
        }

        /// <summary>
        /// Start as dedicated server.
        /// </summary>
        public void StartServer()
        {
            IsServer = true;
            IsClient = false;

            OnServerStarted?.Invoke();
            Debug.Log("[Network] Started as Dedicated Server");
        }

        /// <summary>
        /// Connect to a server as client.
        /// </summary>
        public void StartClient(string address, int port)
        {
            IsServer = false;
            IsClient = true;
            serverAddress = address;
            serverPort = port;

            // When Mirror is integrated:
            // NetworkManager.singleton.networkAddress = address;
            // NetworkManager.singleton.StartClient();

            Debug.Log($"[Network] Connecting to {address}:{port}...");
        }

        /// <summary>
        /// Stop all networking.
        /// </summary>
        public void StopNetwork()
        {
            IsServer = false;
            IsClient = false;
            IsConnected = false;
            ConnectedPlayerCount = 0;

            OnClientDisconnected?.Invoke();
            Debug.Log("[Network] Network stopped");
        }

        /// <summary>
        /// Spawn a player for the given connection.
        /// Server-only method.
        /// </summary>
        public void SpawnPlayer(int connectionId, Vector3 position)
        {
            if (!IsServer) return;

            if (playerPrefab != null)
            {
                var player = Instantiate(playerPrefab, position, Quaternion.identity);
                player.name = $"Player_{connectionId}";
                ConnectedPlayerCount++;
                GameEventBus.RaisePlayerConnected(connectionId);
            }
        }

        /// <summary>
        /// Remove a player on disconnect.
        /// </summary>
        public void DespawnPlayer(int connectionId)
        {
            if (!IsServer) return;
            ConnectedPlayerCount--;
            GameEventBus.RaisePlayerDisconnected(connectionId);
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
