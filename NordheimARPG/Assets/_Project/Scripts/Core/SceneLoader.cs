using System;
using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Nordheim.Core
{
    /// <summary>
    /// Async scene loading with loading screen support and additive scene management.
    /// </summary>
    public class SceneLoader : MonoBehaviour
    {
        public static SceneLoader Instance { get; private set; }

        public event Action<float> OnLoadProgress; // 0-1
        public event Action<string> OnSceneLoaded;
        public event Action OnLoadStarted;

        public bool IsLoading { get; private set; }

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

        public void LoadScene(string sceneName, bool showLoadingScreen = true)
        {
            if (IsLoading) return;
            StartCoroutine(LoadSceneAsync(sceneName, showLoadingScreen));
        }

        public void LoadSceneAdditive(string sceneName)
        {
            if (IsLoading) return;
            StartCoroutine(LoadSceneAdditiveAsync(sceneName));
        }

        public void UnloadScene(string sceneName)
        {
            StartCoroutine(UnloadSceneAsync(sceneName));
        }

        private IEnumerator LoadSceneAsync(string sceneName, bool showLoadingScreen)
        {
            IsLoading = true;
            OnLoadStarted?.Invoke();

            if (showLoadingScreen)
                GameManager.Instance?.TransitionTo(GameState.Loading);

            var operation = SceneManager.LoadSceneAsync(sceneName);
            operation.allowSceneActivation = false;

            while (operation.progress < 0.9f)
            {
                OnLoadProgress?.Invoke(operation.progress / 0.9f);
                yield return null;
            }

            OnLoadProgress?.Invoke(1f);

            // Small delay so loading screen is visible
            yield return new WaitForSecondsRealtime(0.5f);

            operation.allowSceneActivation = true;

            yield return new WaitUntil(() => operation.isDone);

            IsLoading = false;
            OnSceneLoaded?.Invoke(sceneName);
        }

        private IEnumerator LoadSceneAdditiveAsync(string sceneName)
        {
            IsLoading = true;
            var operation = SceneManager.LoadSceneAsync(sceneName, LoadSceneMode.Additive);

            while (!operation.isDone)
            {
                OnLoadProgress?.Invoke(operation.progress);
                yield return null;
            }

            IsLoading = false;
            OnSceneLoaded?.Invoke(sceneName);
        }

        private IEnumerator UnloadSceneAsync(string sceneName)
        {
            var operation = SceneManager.UnloadSceneAsync(sceneName);
            if (operation == null) yield break;

            while (!operation.isDone)
                yield return null;
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
