using UnityEngine;
using UnityEngine.UI;
using Nordheim.Core;
using Nordheim.Characters;
using Nordheim.Skills;

namespace Nordheim.UI
{
    /// <summary>
    /// Manages the main HUD: health/mana orbs, skill bar, minimap reference,
    /// XP bar, buff icons, notification display.
    /// </summary>
    public class HUDController : MonoBehaviour
    {
        [Header("Health & Mana")]
        [SerializeField] private Image healthFill;
        [SerializeField] private Image manaFill;
        [SerializeField] private Text healthText;
        [SerializeField] private Text manaText;

        [Header("XP Bar")]
        [SerializeField] private Image xpFill;
        [SerializeField] private Text levelText;

        [Header("Skill Bar")]
        [SerializeField] private SkillSlotUI[] skillSlots;

        [Header("Notifications")]
        [SerializeField] private Text notificationText;
        [SerializeField] private float notificationDuration = 3f;

        [Header("Target Info")]
        [SerializeField] private GameObject targetInfoPanel;
        [SerializeField] private Image targetHealthFill;
        [SerializeField] private Text targetNameText;

        private CharacterStats playerStats;
        private SkillController skillController;
        private float notificationTimer;

        private void Start()
        {
            // Find player
            var player = GameObject.FindGameObjectWithTag(GameConstants.Tags.Player);
            if (player != null)
            {
                playerStats = player.GetComponent<CharacterStats>();
                skillController = player.GetComponent<SkillController>();
            }

            if (targetInfoPanel != null)
                targetInfoPanel.SetActive(false);
        }

        private void OnEnable()
        {
            GameEventBus.OnNotification += ShowNotification;
            GameEventBus.OnPlayerLevelUp += HandleLevelUp;
        }

        private void OnDisable()
        {
            GameEventBus.OnNotification -= ShowNotification;
            GameEventBus.OnPlayerLevelUp -= HandleLevelUp;
        }

        private void Update()
        {
            UpdateHealthMana();
            UpdateXP();
            UpdateSkillBar();
            UpdateNotification();
        }

        private void UpdateHealthMana()
        {
            if (playerStats == null) return;

            if (healthFill != null)
                healthFill.fillAmount = playerStats.HealthPercent;
            if (manaFill != null)
                manaFill.fillAmount = playerStats.ManaPercent;

            if (healthText != null)
                healthText.text = $"{Mathf.CeilToInt(playerStats.CurrentHealth)} / {Mathf.CeilToInt(playerStats.MaxHealth.Value)}";
            if (manaText != null)
                manaText.text = $"{Mathf.CeilToInt(playerStats.CurrentMana)} / {Mathf.CeilToInt(playerStats.MaxMana.Value)}";
        }

        private void UpdateXP()
        {
            if (playerStats == null) return;

            if (xpFill != null)
            {
                float xpNeeded = playerStats.GetExperienceForNextLevel();
                xpFill.fillAmount = xpNeeded > 0 ? playerStats.Experience / xpNeeded : 0;
            }

            if (levelText != null)
                levelText.text = $"Lv. {playerStats.Level}";
        }

        private void UpdateSkillBar()
        {
            if (skillController == null || skillSlots == null) return;

            var activeSkills = skillController.ActiveSkills;
            for (int i = 0; i < skillSlots.Length && i < SkillController.MAX_SKILL_SLOTS; i++)
            {
                if (skillSlots[i] == null) continue;

                var skill = i < activeSkills.Length ? activeSkills[i] : null;
                skillSlots[i].UpdateSlot(skill);
            }
        }

        private void UpdateNotification()
        {
            if (notificationTimer > 0)
            {
                notificationTimer -= Time.deltaTime;
                if (notificationTimer <= 0 && notificationText != null)
                {
                    notificationText.gameObject.SetActive(false);
                }
            }
        }

        public void ShowNotification(string message)
        {
            if (notificationText != null)
            {
                notificationText.text = message;
                notificationText.gameObject.SetActive(true);
                notificationTimer = notificationDuration;
            }
        }

        private void HandleLevelUp(int newLevel)
        {
            ShowNotification($"Level {newLevel} erreicht!");
        }

        public void ShowTargetInfo(string name, float healthPercent)
        {
            if (targetInfoPanel != null)
            {
                targetInfoPanel.SetActive(true);
                if (targetNameText != null) targetNameText.text = name;
                if (targetHealthFill != null) targetHealthFill.fillAmount = healthPercent;
            }
        }

        public void HideTargetInfo()
        {
            if (targetInfoPanel != null)
                targetInfoPanel.SetActive(false);
        }

        public void SetPlayer(GameObject player)
        {
            if (player != null)
            {
                playerStats = player.GetComponent<CharacterStats>();
                skillController = player.GetComponent<SkillController>();
            }
        }
    }

    /// <summary>
    /// Individual skill slot in the HUD skill bar.
    /// </summary>
    [System.Serializable]
    public class SkillSlotUI
    {
        public Image iconImage;
        public Image cooldownOverlay;
        public Text hotkeyText;

        public void UpdateSlot(PlayerSkillInstance skill)
        {
            if (skill == null || skill.Definition == null)
            {
                if (iconImage != null) iconImage.enabled = false;
                if (cooldownOverlay != null) cooldownOverlay.fillAmount = 0;
                return;
            }

            if (iconImage != null)
            {
                iconImage.enabled = true;
                iconImage.sprite = skill.Definition.Icon;
            }

            if (cooldownOverlay != null)
            {
                if (skill.IsOnCooldown)
                {
                    float maxCd = skill.Definition.GetCooldown(skill.CurrentRank);
                    cooldownOverlay.fillAmount = skill.CooldownTimer / maxCd;
                }
                else
                {
                    cooldownOverlay.fillAmount = 0;
                }
            }
        }
    }
}
