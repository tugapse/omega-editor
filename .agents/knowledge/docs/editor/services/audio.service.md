# AudioService (`src/editor/services/audio.service.ts`)

This service manages the initialization and core components of the audio engine, including the engine instance, caching, sequencing clock, and voice factory.

## Look here to
- How do I start the audio engine context after component initialization?
- Where is the default BPM and timing configuration for the sequencer?
- How can I access the underlying Web Audio API nodes like the Analyser or Master Gain?
- What objects are exposed for creating and managing synthesized sounds?

## Not here
- Logic for loading or playing specific audio assets: Handled by `AudioCache` instances created here, but playback logic resides elsewhere.
- Detailed synthesis parameters: Managed by the `VoiceFactory` but specific patch definitions are external.

## How it works
### Initialization Flow
1. The `AudioService` is instantiated, setting up internal state including `clockConfig` (defaulting to 120 BPM).
2. `AudioEngine`, `AudioCache`, `SequencerClock`, and `VoiceFactory` are instantiated using the engine's context and configuration.
3. The `init()` method must be called to execute `this.engine.initialize()`, which resumes the suspended audio context, typically triggered by a user gesture.

### Accessing Core Components
- Access to the raw Web Audio API context is provided via `getAudioContext()`.
- The master output gain node is accessible via `getMasterGainNode()`, which returns the `SynthBus`.

## Changing it
### Adjusting Default Timing Parameters
1. Modify the `clockConfig` object within `AudioService` to change `bpm`, `ticksPerBeat`, `lookaheadMs`, or `overlapMs`.
2. Ensure any consuming components that rely on the default timing are aware of the change.

## Contracts & pitfalls
- The audio context starts suspended and requires an explicit call to `init()` (which calls `this.engine.initialize()`) to become active, usually triggered by a user gesture.
- The `clockConfig` provides the default timing; if custom timing is needed, the consuming logic must override or provide specific configurations to the `SequencerClock`.
- The service relies on the `omega-game-engine` providing functional `AudioEngine`, `AudioCache`, etc., instances.

## Configuration
No configuration.
