using UnityEngine;

namespace Nordheim.Core
{
    /// <summary>
    /// Central dependency injection installer.
    /// When Zenject/Extenject is installed, this becomes a MonoInstaller.
    /// For now, it manually registers services with the ServiceLocator.
    ///
    /// To migrate to Zenject:
    /// 1. Change base class to MonoInstaller
    /// 2. Override InstallBindings()
    /// 3. Replace ServiceLocator.Register with Container.Bind
    /// </summary>
    public class GameInstaller : MonoBehaviour
    {
        [Header("Core References")]
        [SerializeField] private GameManager gameManager;
        [SerializeField] private InputManager inputManager;
        [SerializeField] private SceneLoader sceneLoader;
        [SerializeField] private ObjectPoolManager objectPoolManager;

        private void Awake()
        {
            InstallBindings();
        }

        private void InstallBindings()
        {
            // Core Services
            if (gameManager != null)
                ServiceLocator.Register<GameManager>(gameManager);
            if (inputManager != null)
                ServiceLocator.Register<InputManager>(inputManager);
            if (sceneLoader != null)
                ServiceLocator.Register<SceneLoader>(sceneLoader);
            if (objectPoolManager != null)
                ServiceLocator.Register<ObjectPoolManager>(objectPoolManager);

            Debug.Log("[GameInstaller] Core services registered.");
        }

        private void OnDestroy()
        {
            ServiceLocator.Clear();
        }
    }
}
