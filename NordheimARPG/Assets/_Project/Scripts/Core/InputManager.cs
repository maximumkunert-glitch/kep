using System;
using UnityEngine;

namespace Nordheim.Core
{
    /// <summary>
    /// Wraps Unity's Input System. Maps game actions to events.
    /// Designed to work with Unity's New Input System but falls back to legacy input.
    /// Replace internals with InputAction references when New Input System package is installed.
    /// </summary>
    public class InputManager : MonoBehaviour
    {
        public static InputManager Instance { get; private set; }

        // Movement
        public event Action<Vector2> OnMoveInput;
        public Vector2 MoveInput { get; private set; }

        // Mouse / Targeting
        public event Action<Vector3> OnPrimaryClick; // left click world position
        public event Action<Vector3> OnSecondaryClick; // right click world position
        public event Action<Vector3> OnMousePositionChanged;
        public Vector3 MouseWorldPosition { get; private set; }

        // Skills (keyboard shortcuts)
        public event Action<int> OnSkillActivated; // skill slot index 0-5
        public event Action OnBasicAttack;

        // UI Toggles
        public event Action OnInventoryToggle;
        public event Action OnSkillTreeToggle;
        public event Action OnMapToggle;
        public event Action OnCharacterSheetToggle;
        public event Action OnPauseToggle;
        public event Action OnInteract;

        // Camera
        public event Action<float> OnZoomInput; // scroll delta

        // Movement type
        public bool UseClickToMove { get; set; } = true;

        private Camera mainCamera;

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

        private void Start()
        {
            mainCamera = Camera.main;
        }

        private void Update()
        {
            if (GameManager.Instance != null && GameManager.Instance.CurrentState != GameState.InGame)
            {
                HandleMenuInput();
                return;
            }

            UpdateMouseWorldPosition();
            HandleMovementInput();
            HandleCombatInput();
            HandleUIInput();
            HandleCameraInput();
        }

        private void UpdateMouseWorldPosition()
        {
            if (mainCamera == null)
            {
                mainCamera = Camera.main;
                if (mainCamera == null) return;
            }

            var ray = mainCamera.ScreenPointToRay(Input.mousePosition);
            if (Physics.Raycast(ray, out var hit, 100f, GameConstants.Layers.GroundMask))
            {
                MouseWorldPosition = hit.point;
                OnMousePositionChanged?.Invoke(MouseWorldPosition);
            }
        }

        private void HandleMovementInput()
        {
            // WASD / Arrow keys movement
            float horizontal = Input.GetAxisRaw("Horizontal");
            float vertical = Input.GetAxisRaw("Vertical");
            MoveInput = new Vector2(horizontal, vertical).normalized;

            if (MoveInput.sqrMagnitude > 0.01f)
                OnMoveInput?.Invoke(MoveInput);

            // Click to move
            if (UseClickToMove && Input.GetMouseButtonDown(0))
            {
                // Only trigger move if not clicking UI
                if (!UnityEngine.EventSystems.EventSystem.current?.IsPointerOverGameObject() ?? true)
                    OnPrimaryClick?.Invoke(MouseWorldPosition);
            }

            if (Input.GetMouseButtonDown(1))
            {
                if (!UnityEngine.EventSystems.EventSystem.current?.IsPointerOverGameObject() ?? true)
                    OnSecondaryClick?.Invoke(MouseWorldPosition);
            }
        }

        private void HandleCombatInput()
        {
            // Basic attack (left click hold or separate key)
            if (Input.GetMouseButton(0) && !UseClickToMove)
                OnBasicAttack?.Invoke();

            // Skill hotkeys
            if (Input.GetKeyDown(KeyCode.Q)) OnSkillActivated?.Invoke(0);
            if (Input.GetKeyDown(KeyCode.W)) OnSkillActivated?.Invoke(1);
            if (Input.GetKeyDown(KeyCode.E)) OnSkillActivated?.Invoke(2);
            if (Input.GetKeyDown(KeyCode.R)) OnSkillActivated?.Invoke(3);
            if (Input.GetKeyDown(KeyCode.Alpha1)) OnSkillActivated?.Invoke(4);
            if (Input.GetKeyDown(KeyCode.Alpha2)) OnSkillActivated?.Invoke(5);
        }

        private void HandleUIInput()
        {
            if (Input.GetKeyDown(KeyCode.I)) OnInventoryToggle?.Invoke();
            if (Input.GetKeyDown(KeyCode.K)) OnSkillTreeToggle?.Invoke();
            if (Input.GetKeyDown(KeyCode.M)) OnMapToggle?.Invoke();
            if (Input.GetKeyDown(KeyCode.C)) OnCharacterSheetToggle?.Invoke();
            if (Input.GetKeyDown(KeyCode.Escape)) OnPauseToggle?.Invoke();
            if (Input.GetKeyDown(KeyCode.F)) OnInteract?.Invoke();
        }

        private void HandleCameraInput()
        {
            float scroll = Input.GetAxis("Mouse ScrollWheel");
            if (Mathf.Abs(scroll) > 0.01f)
                OnZoomInput?.Invoke(scroll);
        }

        private void HandleMenuInput()
        {
            if (Input.GetKeyDown(KeyCode.Escape))
                OnPauseToggle?.Invoke();
        }

        private void OnDestroy()
        {
            if (Instance == this)
                Instance = null;
        }
    }
}
