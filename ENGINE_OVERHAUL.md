# Project GTA X — Engine overhaul notes

## v0.10.0 implementation

This release upgrades the existing Three.js systems rather than replacing the game with a mockup:

- Player movement runs in fixed substeps and uses eased acceleration, deceleration, buffered jumping, coyote time, gravity, and landing response.
- The existing articulated player rig blends joint rotations instead of snapping directly between poses.
- The drivable sedan uses a lightweight tire-slip/traction approximation, speed-sensitive steering, braking grip, suspension travel, and chassis roll.
- The camera uses a damped follow target and retains the existing three-probe collision avoidance.
- A time-of-day cycle moves the key light and blends sky, fog, hemisphere lighting, and emissive city lighting.
- Material response and shadow camera settings were tuned while preserving scalable graphics settings.

## Important limitations

This is not yet equivalent to GTA V. The current player and cars are procedural meshes, not production character/vehicle models. Character motion is still procedural rather than a motion-capture animation set. The car uses a lightweight custom handling model rather than a full rigid-body vehicle simulation. The city is a small procedural district, not a full authored open world. There is no screen-space ambient occlusion, screen-space reflection pipeline, volumetric cloud system, or production post-processing stack in this version.

The next asset milestone requires properly licensed glTF character and vehicle models plus matching animation clips. The next physics milestone requires a tested rigid-body integration with collision shapes and fixed-step world simulation. Those are not represented as completed in v0.10.0.
