using UnityEngine;
using Nordheim.Core;

namespace Nordheim.Data
{
    /// <summary>
    /// ScriptableObject defining a character class: name, starting stats,
    /// skill tree references, base attack animation, visual prefab.
    /// Create one asset per class (Thorborn, Lokis Kind, Odins Auge, etc.)
    /// </summary>
    [CreateAssetMenu(fileName = "NewClass", menuName = "Nordheim/Class Definition")]
    public class ClassDefinition : ScriptableObject
    {
        [Header("Identity")]
        public string ClassId;
        public string DisplayName;
        [TextArea(3, 5)]
        public string Description;
        public GameConstants.CharacterClass CharacterClass;
        public Sprite ClassIcon;
        public Sprite ClassPortrait;

        [Header("Lore")]
        public string GodAspect; // e.g. "Thor", "Loki", "Odin"
        [TextArea(3, 10)]
        public string LoreText;

        [Header("Starting Stats")]
        public int BaseStaerke = 10;
        public int BaseGeschick = 10;
        public int BaseWeisheit = 10;
        public int BaseVitalitaet = 10;
        public int BaseWillenskraft = 10;

        [Header("Stat Growth Per Level")]
        public float StaerkePerLevel = 1f;
        public float GeschickPerLevel = 1f;
        public float WeisheitPerLevel = 1f;
        public float VitalitaetPerLevel = 1f;
        public float WillenskraftPerLevel = 1f;

        [Header("Visuals")]
        public GameObject PlayerPrefab;
        public RuntimeAnimatorController AnimatorController;
        public GameObject ClassSelectPreviewPrefab;

        [Header("Skill Trees")]
        public string[] SkillTreeIds; // References to SkillTreeDefinition assets

        [Header("Starting Equipment")]
        public string StartingWeaponId;
        public string StartingArmorId;

        [Header("Unique Mechanics")]
        public string UniqueResourceName; // e.g. "Runic Power" for Odins Auge
        public float UniqueResourceMax = 100f;
        public Color ClassColor = Color.white;
    }
}
