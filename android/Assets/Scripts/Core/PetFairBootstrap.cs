using CozyAnimalRingToss.Animals;
using CozyAnimalRingToss.Gameplay;
using UnityEngine;

namespace CozyAnimalRingToss.Core
{
    public sealed class PetFairBootstrap : MonoBehaviour
    {
        [SerializeField] private RingLauncher ringLauncher;
        [SerializeField] private AnimalTarget[] animals;

        private void Reset()
        {
            ringLauncher = FindObjectOfType<RingLauncher>();
            animals = FindObjectsOfType<AnimalTarget>();
        }

        private void Awake()
        {
            if (ringLauncher == null)
            {
                ringLauncher = FindObjectOfType<RingLauncher>();
            }

            if (animals == null || animals.Length == 0)
            {
                animals = FindObjectsOfType<AnimalTarget>();
            }

            if (ringLauncher != null)
            {
                ringLauncher.ConfigureAnimals(animals);
            }
        }
    }
}
