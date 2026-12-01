# System architecture and boundaries
GitHub source and static CI -> reviewed Cloudflare Pages assets -> browser. UI owns DOM, speech adapter checks local capability, pure text module owns insertion/deletion and repertoire. No backend or cross-device sync. Development HTTP server binds loopback only. Future separate adapters for transliteration, speech models, workers, export and storage. Prefer local WASM for suitable compute workloads under ADR-0009 and the WASM evaluation plan; add C/Rust only for scoped research or evidence-backed integration. JavaScript remains UI and simple edits. Keep private content out of telemetry and isolate future third-party content.

Optional opt-in service worker caches only explicit static paths, with versioned cache and no document/audio data. Model candidates are research only. See ADR-0012.

Local audio preflight: file picker -> bounded ArrayBuffer transfer -> disposable same-origin module worker -> PCM16 parser -> WASM RMS or JS fallback -> descriptive result. No ASR, storage or upload. See ADR-0015.

ADR-0020: optional supported-rate PCM16 decode/downmix -> bounded 64-tap JS polyphase resampler -> 16 kHz mono -> existing WASM/JS RMS. Original rate labelled in result. Same disposable worker and single-flight ownership; no microphone or ASR.

ADR-0022: explicitly admitted getUserMedia -> AudioContext mono AudioWorklet -> bounded PCM16 -> in-memory WAV -> existing single-flight analysis worker. Shared page microphone lease with browser speech. Silent output, no persisted audio, no upload or ASR. Track stop and context cleanup precede analysis handoff.
