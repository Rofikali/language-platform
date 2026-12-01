# Model intake register — research only (2026-12-01)
## ASR
AAII IndicConformer Assamese INT8 ONNX: https://huggingface.co/aaiiaxom/indicconformer-assamese-onnx-int8
Card declares CC-BY-4.0, credits AI4Bharat, includes raw audio frontend, Conformer encoder and CTC head; lists model_cpu_int8.onnx, model/config JSON, id2token and tokenizer. Upstream: https://github.com/AI4Bharat/IndicConformerASR . Conversion: https://github.com/aaiiaxomi/IndicConformerASR_ONNX_Conversion .
## Transliteration
AAII IndicXlit Assamese INT8: https://huggingface.co/aaiiaxom/indicxlit-roman-to-assamese-onnx-int8
Card declares MIT and credits AI4Bharat; encoder/decoder graphs, source/target vocabularies, model config; word-level decoding. Browser client upstream: https://github.com/aaiiaxomi/indicxlit-onnx-web . Original: https://github.com/AI4Bharat/IndicXlit .
## Gates
Cards are evidence of advertised license, not legal clearance. No weights/code downloaded or distributed. Obtain exact revision and artifact byte counts/hash, separate code/data/model licenses and attribution, inspect actual tensor names/shapes/dtypes/operators, decoding and tokenizer, ONNX Runtime Web version/provider, offline and memory benchmark, real consented evaluation. Pages individual asset limit must be verified; no paid services or remote inference; consider owner-approved static distribution only. Keep manual fallback. No accuracy claim based on upstream fp32 or quantized card claims.

## Pinned upstream metadata
ASR revision 171389d94c147c2af165ba2e34e52c1d6457e0c0; model_cpu_int8.onnx ~199 MB (above 25 MiB individual Pages limit). Xlit revision c4065f395489f928cec58ca9a1840f68589a4b9b; encoder ~6.1 MB, decoder ~8.3 MB. Both Xlit weights individually below that limit; runtime and ancillary assets still require review. Source file listings and pointer SHA-256 recorded in research/models/candidates.json. `pnpm model:verify <candidate-id> <local-model-path>` verifies supplied local file only. No independent weight hash or actual inference yet. Sources: https://huggingface.co/aaiiaxom/indicconformer-assamese-onnx-int8/tree/171389d94c147c2af165ba2e34e52c1d6457e0c0 ; https://huggingface.co/aaiiaxom/indicxlit-roman-to-assamese-onnx-int8/tree/c4065f395489f928cec58ca9a1840f68589a4b9b .

Current model cards reviewed again on 2026-12-01; immutable raw card URLs could not be retrieved. No changes to previous advertised digests; verify all actual bytes before use. See inference-integration.md for original bounded decoder/CTC/WAV contract research. No real ONNX execution yet.

ADR-0019: current Xlit card rechecked (MIT advertised); immutable raw config/vocab still inaccessible. Local harness requires actual bytes, registered graph SHA-256 and independently reviewed metadata hashes; external ONNX Runtime Web 1.23.2 evaluation pin, not adopted dependency. See xlit-local-research.md. No actual model inference yet.
