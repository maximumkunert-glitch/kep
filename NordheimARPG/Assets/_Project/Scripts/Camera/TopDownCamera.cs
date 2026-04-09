using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Camera
{
    /// <summary>
    /// 2.5D top-down camera with slight tilt (Diablo-style ~55-60 degrees).
    /// Smooth follow, zoom, and optional edge-pan.
    /// Designed to work standalone or be replaced by Cinemachine when installed.
    /// </summary>
    public class TopDownCamera : MonoBehaviour
    {
        [Header("Target")]
        [SerializeField] private Transform target;

        [Header("Camera Angle")]
        [SerializeField] private float tiltAngle = 55f; // degrees from horizontal
        [SerializeField] private float yawAngle = 0f; // rotation around Y axis

        [Header("Distance")]
        [SerializeField] private float defaultDistance = 15f;
        [SerializeField] private float minDistance = 8f;
        [SerializeField] private float maxDistance = 25f;
        [SerializeField] private float zoomSpeed = 3f;
        [SerializeField] private float zoomSmoothSpeed = 10f;

        [Header("Follow")]
        [SerializeField] private float followSmoothSpeed = 8f;
        [SerializeField] private Vector3 targetOffset = new Vector3(0, 0, 0);

        [Header("Edge Pan (Optional)")]
        [SerializeField] private bool enableEdgePan = false;
        [SerializeField] private float edgePanSpeed = 5f;
        [SerializeField] private float edgePanThreshold = 20f; // pixels from screen edge

        [Header("Screen Shake")]
        [SerializeField] private float shakeDecay = 5f;

        private float currentDistance;
        private float targetDistance;
        private Vector3 currentPosition;
        private Vector3 shakeOffset;
        private float shakeMagnitude;

        public Transform Target
        {
            get => target;
            set => target = value;
        }

        private void Start()
        {
            currentDistance = defaultDistance;
            targetDistance = defaultDistance;

            if (target != null)
            {
                currentPosition = target.position + targetOffset;
                UpdateCameraPosition(true);
            }
        }

        private void OnEnable()
        {
            if (InputManager.Instance != null)
                InputManager.Instance.OnZoomInput += HandleZoomInput;
        }

        private void OnDisable()
        {
            if (InputManager.Instance != null)
                InputManager.Instance.OnZoomInput -= HandleZoomInput;
        }

        private void LateUpdate()
        {
            if (target == null) return;

            // Update zoom
            currentDistance = Mathf.Lerp(currentDistance, targetDistance, zoomSmoothSpeed * Time.deltaTime);

            // Calculate target position
            Vector3 desiredPosition = target.position + targetOffset;

            // Edge panning
            if (enableEdgePan)
            {
                desiredPosition += GetEdgePanOffset();
            }

            // Smooth follow
            currentPosition = Vector3.Lerp(currentPosition, desiredPosition, followSmoothSpeed * Time.deltaTime);

            // Update camera position
            UpdateCameraPosition(false);

            // Apply screen shake
            UpdateScreenShake();
        }

        private void UpdateCameraPosition(bool instant)
        {
            // Calculate camera position based on tilt angle and distance
            float tiltRad = tiltAngle * Mathf.Deg2Rad;
            float yawRad = yawAngle * Mathf.Deg2Rad;

            Vector3 offset = new Vector3(
                Mathf.Sin(yawRad) * Mathf.Cos(tiltRad) * currentDistance,
                Mathf.Sin(tiltRad) * currentDistance,
                -Mathf.Cos(yawRad) * Mathf.Cos(tiltRad) * currentDistance
            );

            Vector3 newPosition = currentPosition + offset + shakeOffset;

            if (instant)
            {
                transform.position = newPosition;
            }
            else
            {
                transform.position = newPosition;
            }

            // Always look at the target position
            transform.LookAt(currentPosition + shakeOffset);
        }

        private void HandleZoomInput(float scrollDelta)
        {
            targetDistance -= scrollDelta * zoomSpeed;
            targetDistance = Mathf.Clamp(targetDistance, minDistance, maxDistance);
        }

        private Vector3 GetEdgePanOffset()
        {
            Vector3 offset = Vector3.zero;
            Vector3 mousePos = Input.mousePosition;

            if (mousePos.x < edgePanThreshold)
                offset -= transform.right * edgePanSpeed * Time.deltaTime;
            else if (mousePos.x > Screen.width - edgePanThreshold)
                offset += transform.right * edgePanSpeed * Time.deltaTime;

            if (mousePos.y < edgePanThreshold)
                offset -= Vector3.Cross(transform.right, Vector3.up).normalized * edgePanSpeed * Time.deltaTime;
            else if (mousePos.y > Screen.height - edgePanThreshold)
                offset += Vector3.Cross(transform.right, Vector3.up).normalized * edgePanSpeed * Time.deltaTime;

            return offset;
        }

        // Screen Shake
        public void Shake(float magnitude, float duration = 0.2f)
        {
            shakeMagnitude = magnitude;
            Invoke(nameof(ResetShake), duration);
        }

        private void UpdateScreenShake()
        {
            if (shakeMagnitude > 0.01f)
            {
                shakeOffset = Random.insideUnitSphere * shakeMagnitude;
                shakeOffset.y = Mathf.Abs(shakeOffset.y) * 0.5f; // Less vertical shake
                shakeMagnitude = Mathf.Lerp(shakeMagnitude, 0, shakeDecay * Time.deltaTime);
            }
            else
            {
                shakeOffset = Vector3.zero;
                shakeMagnitude = 0;
            }
        }

        private void ResetShake()
        {
            shakeMagnitude = 0;
        }

        // Utility
        public void SetTarget(Transform newTarget)
        {
            target = newTarget;
            if (target != null)
            {
                currentPosition = target.position + targetOffset;
                UpdateCameraPosition(true);
            }
        }

        public void ResetZoom()
        {
            targetDistance = defaultDistance;
        }

        public void SetTiltAngle(float angle)
        {
            tiltAngle = Mathf.Clamp(angle, 30f, 80f);
        }

        public Ray GetMouseRay()
        {
            return UnityEngine.Camera.main.ScreenPointToRay(Input.mousePosition);
        }
    }
}
