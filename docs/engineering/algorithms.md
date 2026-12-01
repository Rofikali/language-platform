# DSA, mathematics and complexity register
Actual algorithms, with units and limitations. n = input units, T frames, C classes, V vocabulary size, L decode steps, a/b reference/hypothesis token counts, A static assets. Complexity excludes browser/model internals unless stated.
| Component | Structure / algorithm | Time / auxiliary memory | Invariant |
|---|---|---|---|
| Keyboard | ordered character groups, Map of Roman words | candidate lookup expected O(n) for hashing bounded word; O(V) map entries | preserve ৰ/ৱ, unknown unchanged |
| Text edits | JS string slicing, Intl.Segmenter | O(n) worst-case copying/segmentation; O(n) output | UTF-16 offsets not Unicode character counts |
| Static registry | immutable array -> derived object/array | O(A) construction; O(1) expected HTTP lookup, O(A) shell membership | exact inventory, no wildcard |
| WAV | bounded RIFF chunk scan + PCM16 downmix | O(n) samples/bytes, O(n) float output | chunk bounds, rate, duration |
| RMS | blocks of at most 16384, fixed WASM page | O(n) time, 64 KiB linear memory plus decoded PCM and copies | finite normalized samples |
| CTC | per-frame argmax + repeat/blank collapse | O(T*C) time, O(T) token space | blank separates repeats, finite logits |
| IndicXlit research | vocabulary Map + autoregression | O(L*V) score scan plus unknown neural compute; O(L+V) metadata excluding tensors | explicit EOS and 40-step cap |
| WER/CER | rolling-row Levenshtein DP | O(a*b) time, O(b) row memory | <=2048 tokens per side; empty reference null |
| Artifact digest | streaming SHA-256 | O(n) time, fixed 64 KiB read buffer | exact digest and stable descriptor metadata |
## Mathematics
PCM16 normalized x = s/32768; stereo mono x=(l+r)/2. RMS = sqrt(sum(x_i^2)/N); combine blocks by sum(N_j * RMS_j^2)/sum(N_j), then sqrt; peak=max(abs(x_i)); duration=N/16000 seconds. 30 s -> 480000 mono samples, Float32 decoded storage 1,920,000 bytes (~1.83 MiB), plus input up to 2 MiB, worker/runtime/GC overhead; 64 KiB is not whole-app memory. Downmix peak is not per-channel peak; no clipping or quality certification. Float64 accumulation, finite checks, JS/WASM equivalence within stated tolerance.
Edit distance D(i,j)=min(D(i-1,j)+1,D(i,j-1)+1,D(i-1,j-1)+[a_i != b_j]); WER=(S+D+I)/N_ref for words, CER for code points; rates may exceed 1; raw tokenizer convention, report numerator/denominator, no claim of orthographic accuracy. For inference measure top-k accuracy, WER/CER by dialect/noise, latency p50/p95, real-time factor=processing seconds/audio seconds, peak memory and model transfer bytes. Synthetic fixtures and actual model runs remain distinct. No nanosecond or kernel-grade guarantee. Choose hash maps, tries, heaps, queues, SIMD or caches only with measured need; document invariants and bounds before adoption.

## Independent test oracles (ADR-0018)
Integer PCM fixture oracle accumulates normalized squares directly (not weighted block means), compares JS and WASM within absolute 1e-12. Test block lengths 1/16383/16384/16385/32769, silence, stereo cancellation, exact 480000 samples and refusal of 480001; malformed chunk bounds. Full-matrix Levenshtein reference tests all pairs of 15 strings (225 pairs) over ৰ/ৱ up to length 3; verify code-point count and WER >1. CTC tests 3^4=81 short sequences and tie choice (lowest class index on equal maxima), blank behavior and empty frames. These are deterministic finite tests, not exhaustive proof for unbounded input or real model accuracy.
