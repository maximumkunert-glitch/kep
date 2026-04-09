using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Combat
{
    /// <summary>
    /// Manages active hitboxes for melee attacks.
    /// Tracks which entities were already hit per swing to prevent double-hitting.
    /// </summary>
    public class HitboxManager : MonoBehaviour
    {
        [Header("Settings")]
        [SerializeField] private LayerMask hitLayers;
        [SerializeField] private Transform hitboxOrigin;

        private readonly HashSet<GameObject> hitThisSwing = new HashSet<GameObject>();
        private bool isSwingActive;

        public event System.Action<GameObject> OnHitDetected;

        public void StartSwing()
        {
            hitThisSwing.Clear();
            isSwingActive = true;
        }

        public void EndSwing()
        {
            isSwingActive = false;
            hitThisSwing.Clear();
        }

        /// <summary>
        /// Check for hits in a melee arc in front of the character.
        /// Call this during the active frames of a melee attack animation.
        /// </summary>
        public List<GameObject> CheckMeleeHit(float range, float arcAngle)
        {
            if (!isSwingActive) return null;

            var results = new List<GameObject>();
            var origin = hitboxOrigin != null ? hitboxOrigin : transform;
            var colliders = Physics.OverlapSphere(origin.position, range, hitLayers);

            foreach (var col in colliders)
            {
                if (col.gameObject == gameObject) continue;
                if (hitThisSwing.Contains(col.gameObject)) continue;

                // Check if within arc
                Vector3 dirToTarget = (col.transform.position - origin.position).normalized;
                float angle = Vector3.Angle(origin.forward, dirToTarget);

                if (angle <= arcAngle * 0.5f)
                {
                    hitThisSwing.Add(col.gameObject);
                    results.Add(col.gameObject);
                    OnHitDetected?.Invoke(col.gameObject);
                }
            }

            return results;
        }

        /// <summary>
        /// Check for hits in a circular area (ground slam, stomp).
        /// </summary>
        public List<GameObject> CheckAoEHit(Vector3 center, float radius)
        {
            var results = new List<GameObject>();
            var colliders = Physics.OverlapSphere(center, radius, hitLayers);

            foreach (var col in colliders)
            {
                if (col.gameObject == gameObject) continue;
                if (hitThisSwing.Contains(col.gameObject)) continue;

                hitThisSwing.Add(col.gameObject);
                results.Add(col.gameObject);
                OnHitDetected?.Invoke(col.gameObject);
            }

            return results;
        }

        /// <summary>
        /// Check for hits in a cone (breath attack, cone spell).
        /// </summary>
        public List<GameObject> CheckConeHit(float range, float coneAngle)
        {
            return CheckMeleeHit(range, coneAngle);
        }

        /// <summary>
        /// Raycast-based line hit detection.
        /// </summary>
        public List<GameObject> CheckLineHit(Vector3 origin, Vector3 direction, float length, float width)
        {
            var results = new List<GameObject>();
            var hits = Physics.SphereCastAll(origin, width * 0.5f, direction, length, hitLayers);

            foreach (var hit in hits)
            {
                if (hit.collider.gameObject == gameObject) continue;
                if (hitThisSwing.Contains(hit.collider.gameObject)) continue;

                hitThisSwing.Add(hit.collider.gameObject);
                results.Add(hit.collider.gameObject);
                OnHitDetected?.Invoke(hit.collider.gameObject);
            }

            return results;
        }
    }
}
