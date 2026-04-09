using System;
using System.Collections.Generic;
using UnityEngine;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Data;

namespace Nordheim.Skills
{
    /// <summary>
    /// Manages skill point allocation, validates prerequisites, tracks unlocked nodes per tree.
    /// </summary>
    public class SkillTreeManager : MonoBehaviour
    {
        [Header("Skill Tree Data")]
        [SerializeField] private SkillTreeDefinition[] availableTrees;

        private CharacterStats stats;
        private SkillController skillController;

        // Tracking: skillId -> current rank
        private readonly Dictionary<string, int> skillRanks = new Dictionary<string, int>();
        private readonly Dictionary<string, int> totalPointsInTree = new Dictionary<string, int>();

        public event Action<string, int> OnSkillRankChanged; // skillId, newRank
        public event Action<int> OnSkillPointsChanged; // remaining points

        public IReadOnlyDictionary<string, int> SkillRanks => skillRanks;

        private void Awake()
        {
            stats = GetComponent<CharacterStats>();
            skillController = GetComponent<SkillController>();
        }

        /// <summary>
        /// Attempt to allocate a skill point into a node.
        /// </summary>
        public bool AllocatePoint(string skillId)
        {
            if (stats.UnspentSkillPoints <= 0) return false;

            // Find the skill definition
            SkillDefinition skillDef = FindSkillDefinition(skillId);
            if (skillDef == null)
            {
                Debug.LogWarning($"[SkillTree] Skill '{skillId}' not found.");
                return false;
            }

            // Check max rank
            int currentRank = GetSkillRank(skillId);
            if (currentRank >= skillDef.MaxRank) return false;

            // Validate prerequisites
            if (!ArePrerequisitesMet(skillDef)) return false;

            // Validate tier requirements (need X total points in tree to unlock tier Y)
            if (!IsTierUnlocked(skillDef)) return false;

            // Allocate
            skillRanks[skillId] = currentRank + 1;

            // Track total points in tree
            string treeId = FindTreeForSkill(skillId);
            if (treeId != null)
            {
                if (!totalPointsInTree.ContainsKey(treeId))
                    totalPointsInTree[treeId] = 0;
                totalPointsInTree[treeId]++;
            }

            // Learn skill if first rank
            if (currentRank == 0)
            {
                skillController?.LearnSkill(skillDef);
            }
            else
            {
                // Update existing skill rank
                var instance = skillController?.GetLearnedSkill(skillId);
                if (instance != null)
                    instance.CurrentRank = currentRank + 1;
            }

            OnSkillRankChanged?.Invoke(skillId, currentRank + 1);
            OnSkillPointsChanged?.Invoke(stats.UnspentSkillPoints);
            GameEventBus.RaiseSkillPointAllocated(skillId, currentRank + 1);

            return true;
        }

        public int GetSkillRank(string skillId)
        {
            return skillRanks.TryGetValue(skillId, out int rank) ? rank : 0;
        }

        public bool IsSkillUnlocked(string skillId)
        {
            return GetSkillRank(skillId) > 0;
        }

        public bool IsSkillMaxed(string skillId)
        {
            var def = FindSkillDefinition(skillId);
            if (def == null) return false;
            return GetSkillRank(skillId) >= def.MaxRank;
        }

        public bool CanAllocate(string skillId)
        {
            if (stats.UnspentSkillPoints <= 0) return false;

            var def = FindSkillDefinition(skillId);
            if (def == null) return false;
            if (GetSkillRank(skillId) >= def.MaxRank) return false;
            if (!ArePrerequisitesMet(def)) return false;
            if (!IsTierUnlocked(def)) return false;

            return true;
        }

        private bool ArePrerequisitesMet(SkillDefinition skillDef)
        {
            if (skillDef.PrerequisiteSkillIds == null) return true;

            foreach (var prereqId in skillDef.PrerequisiteSkillIds)
            {
                if (string.IsNullOrEmpty(prereqId)) continue;
                if (!IsSkillUnlocked(prereqId)) return false;
            }

            return true;
        }

        private bool IsTierUnlocked(SkillDefinition skillDef)
        {
            // Each tier requires (tier - 1) * 5 total points in the tree
            int requiredPoints = (skillDef.TierLevel - 1) * 5;
            string treeId = FindTreeForSkill(skillDef.SkillId);
            if (treeId == null) return true;

            int currentPoints = totalPointsInTree.TryGetValue(treeId, out int pts) ? pts : 0;
            return currentPoints >= requiredPoints;
        }

        public int GetTotalPointsInTree(string treeId)
        {
            return totalPointsInTree.TryGetValue(treeId, out int pts) ? pts : 0;
        }

        private SkillDefinition FindSkillDefinition(string skillId)
        {
            if (availableTrees == null) return null;

            foreach (var tree in availableTrees)
            {
                if (tree?.Nodes == null) continue;
                foreach (var node in tree.Nodes)
                {
                    if (node != null && node.SkillId == skillId)
                        return node;
                }
            }
            return null;
        }

        private string FindTreeForSkill(string skillId)
        {
            if (availableTrees == null) return null;

            foreach (var tree in availableTrees)
            {
                if (tree?.Nodes == null) continue;
                foreach (var node in tree.Nodes)
                {
                    if (node != null && node.SkillId == skillId)
                        return tree.TreeId;
                }
            }
            return null;
        }

        /// <summary>
        /// Reset all allocated points (respec).
        /// </summary>
        public void ResetAllPoints()
        {
            int totalRefunded = 0;
            foreach (var kvp in skillRanks)
            {
                totalRefunded += kvp.Value;
            }

            skillRanks.Clear();
            totalPointsInTree.Clear();

            // Refund points would be handled externally
            OnSkillPointsChanged?.Invoke(stats.UnspentSkillPoints);
        }
    }

    /// <summary>
    /// ScriptableObject defining a skill tree: its name, nodes, and connections.
    /// </summary>
    [CreateAssetMenu(fileName = "NewSkillTree", menuName = "Nordheim/Skill Tree Definition")]
    public class SkillTreeDefinition : ScriptableObject
    {
        public string TreeId;
        public string TreeName; // e.g. "Donnerweg" for Thorborn's thunder path
        public string Description;
        public Sprite TreeIcon;
        public GameConstants.CharacterClass ClassRestriction;
        public SkillDefinition[] Nodes;
    }
}
