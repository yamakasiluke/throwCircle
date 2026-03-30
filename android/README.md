# Cozy Animal Ring Toss for Unity Android

This folder is an Android-first Unity migration target for the existing web prototype.

## What is here

- `Assets/Scripts/Core`: round flow, persistence, and scene bootstrap contracts.
- `Assets/Scripts/Gameplay`: ring launch, scoring window, and projectile lifecycle.
- `Assets/Scripts/Animals`: cute animal target behavior and reactive sidestep logic.
- `Assets/Scripts/UI`: HUD binding for score, rings remaining, and result state.
- `Packages/manifest.json`: Unity package dependencies for Android/mobile-friendly development.
- `ProjectSettings/ProjectVersion.txt`: Unity editor version target.

## Target Unity setup

- Unity `2022.3 LTS`
- Platform: `Android`
- Render pipeline: built-in pipeline for lowest setup friction in this repo scaffold
- Input: `Input System` package

## Expected Scene Hierarchy

Create a scene at `Assets/Scenes/Main.unity` with this hierarchy:

```text
Main Camera
Directional Light
GameRoot
  GameManager
  RingLauncher
  RingProjectile
  HUDController
  PetFairBootstrap
  Ground
  TossLaneTrigger
  AnimalTargets
    Peaches
    Biscuit
    Mochi
Canvas
  TopHUD
  MessageLabel
  ResultPanel
```

## Wiring steps in Unity

1. Open `android/` as a Unity project.
2. Switch Build Target to Android.
3. Create the `Main.unity` scene and attach:
   - `GameManager` to `GameRoot`
   - `RingLauncher` to `GameRoot`
   - `HUDController` to `Canvas`
   - `PetFairBootstrap` to `GameRoot`
4. Add a `Rigidbody` and a torus mesh or placeholder ring mesh to the ring object, then assign it to `RingLauncher`.
5. Create three animal GameObjects with colliders and attach `AnimalTarget`.
6. Hook each `AnimalTarget` into `PetFairBootstrap`.
7. Assign Text/UI references into `HUDController`.
8. Player Settings:
   - Orientation: Portrait
   - Scripting Backend: IL2CPP
   - Target Architectures: ARM64
9. Save scene and build for Android.

## Current migration scope

- Ported gameplay architecture and Android-first folder layout.
- Web code remains intact at the repo root.
- No `.unity` scene or imported art assets are generated here because Unity Editor is not installed in this environment.
