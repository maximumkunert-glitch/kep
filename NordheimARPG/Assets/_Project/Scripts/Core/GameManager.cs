using UnityEngine;

namespace Nordheim.Core
{
    public enum GameState
    {
        Boot,
        MainMenu,
        Loading,
        CharacterSelect,
        InGame,
        Paused,
        GameOver
    }

    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        [SerializeField] private GameState initialState = GameState.Boot;

        public GameState CurrentState { get; private set; }
        public bool IsGamePaused => CurrentState == GameState.Paused;

        private GameState previousState;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }

            Instance = this;
            DontDestroyOnLoad(gameObject);

            CurrentState = initialState;
        }

        private void Start()
        {
            TransitionTo(initialState);
        }

        public void TransitionTo(GameState newState)
        {
            if (CurrentState == newState) return;

            previousState = CurrentState;
            GameState oldState = CurrentState;
            CurrentState = newState;

            OnExitState(oldState);
            OnEnterState(newState);

            GameEventBus.RaiseGameStateChanged(oldState, newState);

            Debug.Log($"[GameManager] State: {oldState} -> {newState}");
        }

        private void OnEnterState(GameState state)
        {
            switch (state)
            {
                case GameState.Boot:
                    InitializeGame();
                    break;
                case GameState.MainMenu:
                    Time.timeScale = 1f;
                    break;
                case GameState.Loading:
                    break;
                case GameState.InGame:
                    Time.timeScale = 1f;
                    break;
                case GameState.Paused:
                    Time.timeScale = 0f;
                    break;
                case GameState.GameOver:
                    break;
            }
        }

        private void OnExitState(GameState state)
        {
            switch (state)
            {
                case GameState.Paused:
                    Time.timeScale = 1f;
                    break;
            }
        }

        private void InitializeGame()
        {
            Debug.Log("[GameManager] Initializing game systems...");
            // Systems are initialized via DI (GameInstaller) or self-register
            TransitionTo(GameState.MainMenu);
        }

        public void PauseGame()
        {
            if (CurrentState == GameState.InGame)
                TransitionTo(GameState.Paused);
        }

        public void ResumeGame()
        {
            if (CurrentState == GameState.Paused)
                TransitionTo(GameState.InGame);
        }

        public void TogglePause()
        {
            if (CurrentState == GameState.InGame)
                PauseGame();
            else if (CurrentState == GameState.Paused)
                ResumeGame();
        }

        public void StartGame()
        {
            TransitionTo(GameState.Loading);
        }

        public void OnLoadingComplete()
        {
            TransitionTo(GameState.InGame);
        }

        public void ReturnToMainMenu()
        {
            TransitionTo(GameState.MainMenu);
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
