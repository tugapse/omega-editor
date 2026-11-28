# Physics in the editor

Done on 2026-11-28. The engine has a full physics module over Rapier (`PhysicsWorld`, `RapierBackend`, `RigidBodyBehaviour`, `ColliderBehaviour`), used by the bowling and terrain examples. The editor could not use it: the behaviours were not registered, nothing created a world, and there was no inspector.

## What was done

- **Engine (Unreleased, the next 6.5.0):**
  - `RigidBodyBehaviour` and `ColliderBehaviour` are registered (`Behaviours/Physics`).
  - A collider saves its `shape` and `offset` (lists that the automatic saving dropped), and both behaviours keep `active` and `uuid`.
  - No more "no PhysicsWorld" warning while a scene is edited.
  - `PhysicsWorld.destroy()` can run twice. The editor destroys a scene on Stop and again when it loads the next one, and Rapier threw on the second free.
- **Editor, Play:** if the scene has a body, a collider or a terrain, a `PhysicsWorld` is made before `scene.initialize()`, so bodies and colliders join it and terrains build their chunk colliders.
  - Rapier (`@dimforge/rapier3d-compat`) is imported the first time it is needed, as a 4.3 MB lazy chunk.
  - Pause pauses the world, because a scene's behaviours step even when it is not running.
  - Stop destroys it with the scene.
- **Inspector** (`physics-inspector`):
  - Collider: shape (box, sphere, capsule, cylinder; shapes made in code are shown and kept), half sizes, centre, "Ajustar à malha" (from the entity's mesh bounds), friction, bounce, density, mass, sensor, contact events.
  - Body: kind (Dinâmico, Cinemático, Fixo) with a hint, mass, damping, gravity scale, CCD, sleeping. A body without a collider says so and offers "+ Colisor", which is fitted to the mesh.
- **Viewport:** the selected entity's colliders, and those under it, are drawn as green wires (`ColliderGizmo`); sensors are yellow and inactive colliders grey.
- **"+" menu:** Capsule (it fits the default capsule collider), Cone, Pin and Vase, all turned with the engine's `LathePrimitive`.
- **Cleanup:**
  - The dead `src/engine/phisics` (an old cannon-es bridge that nothing imported) is gone, and so is the `cannon-es` dependency.
  - The `all` bundle budget is now 6 MB (warning) and 8 MB (error), because it counts the Rapier chunk that only loads on Play. The `initial` budget is unchanged (1.31 MB).

## Decisions

1. **The world lives in the editor's Play, not in the scene file.** A scene saves its bodies and colliders, not a world. A game that loads a scene must make a world as the examples do.
2. **Rapier is lazy**, so the editor's first load stays as it was.
3. **Only primitive shapes are edited.** Meshes and heightfields come from code (terrains) and are kept as they are.
4. **Nothing is pushed or released without the user's OK.** The engine release (6.5.0), the npm publish and the pushes were blocked by the permission check and are left for the user. Until 6.5.0 is out, the editor's `package.json` stays at `^6.4.0`. A build with npm 6.4.0 compiles, but has no physics in the "Add behaviour" menu and saves collider shapes incompletely.

## Checked

Headless Chrome against the local docker stack, with a test user in the local SQLite only:
- add a ground (a box collider 40 × 1 × 40) and a box with a body; the inspector warns that there is no collider, and "+ Colisor" adds one;
- Play: the box falls from 5 m and rests on the ground at 0.5 m. Stop: it is back at 5 m and the world is gone, with no errors;
- the scene saved to the API and reloaded keeps the capsule shape, the offset and the mass, and plays the same;
- `npm ci --dry-run` passes, and the production build passes.
