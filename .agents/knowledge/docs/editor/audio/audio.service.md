# AudioService (`src/editor/audio/audio.service.ts`)

This service manages the entire audio subsystem, encapsulating the `AudioEngine`, sample caching, timing via `SequencerClock`, and voice synthesis capabilities.

## Look here to
- How do I start the audio engine after initialization?
- Where is the configuration for tempo (`bpm`) and timing (`lookaheadMs`) stored?
- How can I access the raw Web Audio API context or the master gain node?
- What is the primary entry point for setting up audio components?

## Not here
- Specific audio sample loading logic: Handled by `AudioCache` methods.
- Voice synthesis parameter manipulation: Handled by `VoiceFactory` methods.

## How it works
### Initialization Flow
1. The `AudioService` is instantiated, creating instances of `AudioEngine`, `AudioCache`, `SequencerClock`, and `VoiceFactory` using internal configuration (`clockConfig`) and the engine's context.
2. The `init()` method is called to execute `this.engine.initialize()`, which resumes the suspended audio context, adhering to browser policies.

### Accessing Components
1. Accessing the core engine context is done via `getAudioContext()`, which returns the `AudioContext` from `this.engine`.
2. Visualization data is retrieved using `getAnalyserNode()`, which returns the `AnalyserNode` from `this.engine`.
3. Overall volume control is accessed via `getMasterGainNode()`, which returns the `GainNode` from `this.engine.getSynthBus()`.

## Changing it
### Adjusting Sequencer Timing
1. Modify the `clockConfig` object within `AudioService` to change `bpm`, `ticksPerBeat`, `lookaheadMs`, or `overlapMs`.
2. Ensure that any component relying on the clock (e.g., scheduling functions) is aware of these changes.

### Swapping Audio Engine Implementation
1. Replace the instantiation of `new AudioEngine()` with a different engine implementation.
2. Update all dependent properties (`cache`, `clock`, `factory`) to correctly initialize using the new engine's context and buses.

## Contracts & pitfalls
- The `init()` method must be called after user interaction to ensure the browser's audio context is active.
- The `clockConfig` values (e.g., `lookaheadMs`) directly control timing precision and latency; changing these affects perceived musical timing.
- The `factory` relies on the engine's specific bus structures (`getSynthBus()`, etc.) for routing; these buses must remain available.

## Configuration
No configuration.
