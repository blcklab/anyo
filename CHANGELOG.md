## 0.11.0-rc.40

- Coalesce hover picking to a single animation-frame update while retaining immediate clicks.
- Prevent duplicate frame loops and stale XR callbacks during driver restart.
- Develop against Sekai64 0.8.0-rc.59; retain the existing optional renderer peer range.

## 0.11.0-rc.38

- Opt-in deferred GLB decorations with critical-asset readiness, bounded concurrency and replacement-safe disposal.
- Optional near-first scheduling and authored camera-distance visibility gates; eager loading remains the default.
- Validate against Sekai64 0.8.0-rc.57.

## 0.11.0-rc.37

### Post-freeze Step 13 — external geometry-provider integration proof

- Keep the rc.36 long-term geometry freeze intact: no `src/geometry` runtime semantics, geometry ABI, built-in vocabulary, or World 0.8/0.9 schema change.
- Add `examples/geometry-extension-provider/`, a private external-package reference with `blcklab.reference:twisted-spire` (generic Core composition) and `blcklab.reference:stellated-prism` (custom indexed topology lowered through `mesh`).
- Add a standalone strict World 0.9 example using both provider kinds, normal ordered modifiers, and procedural collision.
- Add public provider-authoring documentation covering trust boundaries, versioned `g2` provenance, generic-lowering guidance, ResourceGraph mesh baking, collision, and when an extension is preferable to reopening Core.
- Add `verify:geometry-extension-example` to the normal release gate. The verifier copies the reference provider outside the repository and proves it works against built public Anyo APIs without private source/build imports.
- Add focused post-freeze tests for missing-provider failure, external-copy isolation, deterministic provider identity, renderer-neutral graph baking, and normal World/collision integration.

## 0.11.0-rc.36

### Universal Geometry Step 12 — long-term freeze contract

- Close the rc.25–rc.35 universal-geometry feature series without adding new geometry/compiler/renderer semantics.
- Add the authoritative long-term geometry freeze contract and a machine-readable snapshot covering `anyo.geometry/1`, built-in kinds/operators, curve/field vocabularies, World 0.8/0.9 schema checkpoints, and the Step 11 showcase proof.
- Add `npm run verify:geometry-freeze` and include it in `npm run check` so accidental Core vocabulary, ABI, schema-checkpoint, or showcase drift fails release validation.
- Freeze the decision order: compose existing geometry -> operators -> arbitrary indexed mesh -> trusted namespaced extension -> Core only for a fundamental missing capability.
- Explicitly defer SDF/implicit modeling, marching cubes, surface nets, voxel geometry, advanced remeshing, sculpting, GPU procedural meshing, and CAD-level modeling to separate post-freeze architecture milestones.
- Preserve World 0.8/0.9 schemas, `anyo.geometry/1`, zero runtime dependencies, and Sekai64 `0.8.0-rc.56` unchanged.

## 0.11.0-rc.35

### Universal Geometry Step 11 — showcase / torture proof

- Add `examples/universal-geometry-showcase/world.anyo.json`, a strict World 0.9 acceptance scene that builds eight semantically different forms using only generic geometry composition.
- Prove a spiral tower, curved bridge, tree-like form, twisted sculpture, arched doorway, rocky formation, pipe/cable network, and procedural pavilion without adding semantic geometry kinds to Anyo Core.
- Exercise reusable curves/profiles/fields, sweep, loft, extrusion, CSG subtraction, raw indexed mesh, mirror, twist/taper/bend, array, and field displacement in one deterministic scene.
- Add automated showcase acceptance covering strict schema validation, deterministic g2 identities, zero geometry diagnostics, bounded total mesh size, renderer-neutral ResourceGraph realization, and full headless World loading.
- Keep the milestone proof-only: no new geometry algorithm, no World schema change, no runtime dependency, and no Sekai64 source change.
- Automated package validation remains renderer-adapter covered; real-hardware WebGPU/WebGL2 visual acceptance remains a final manual presentation check before the Step 12 long-term freeze.

## 0.11.0-rc.34

### Universal Geometry Step 10 — validation and hardening

- Harden `inspectGeometryMesh()` against malformed runtime objects, non-finite attributes, invalid indices/groups, and runaway diagnostic volume while preserving structured `GeometryValidationError` behavior.
- Add non-fatal diagnostics for degenerate triangles, shared-edge winding conflicts, zero-length/malformed normal/tangent vectors, overlapping groups, and stale/invalid supplied bounds. Unusual but valid meshes remain accepted by default.
- Add configurable strict promotion (`ignore` / `warn` / `error`) for degenerates, vector attributes, group overlaps, and winding; supplied bounds default to deterministic repair but can be rejected with `bounds: "error"`.
- Recompute canonical final bounds from vertex positions instead of trusting stale generated bounds. Diagnostics include recovery suggestions and structured geometry/operator context when available.
- Add explicit `maxGeometryGroups` and `maxGeometryAttributeValues` safety limits, enforce them before typed-array allocation for raw `mesh` authoring, and retain the existing vertex/index/depth/instance limits.
- Bound warning accumulation with `maxDiagnostics` and bound the memory-heavier winding scan with `windingTriangleLimit`.
- Add compiler `onDiagnostic` and `validation` options without changing geometry identity: validation policy and safety limits remain excluded from `g2` build keys.
- Preserve World 0.8/0.9 schemas, renderer behavior, zero runtime dependencies, and `@blcklab/sekai64@0.8.0-rc.56`.

## 0.11.0-rc.33

### Universal Geometry Step 9 — deterministic build identity, provenance, and cacheability

- Keep `hashGeometryDefinition()` as the stable pure canonical-source `g1` hash while adding canonical compiler/resource `g2` build identity through `GeometryBuildIdentity`, `GEOMETRY_BUILD_ABI`, and `hashGeometryBuildIdentity()`.
- Include normalized source content, ordered modifier parameters, resolved reusable curve/profile/field content, the geometry build ABI, and sorted namespaced extension namespace/version/kind provenance in compiler/cache identity.
- Add `GeometryCompiler.identityFor()` and expose inspectable identity on `GeometryBuildResult` so cache/provenance decisions are diagnosable rather than opaque.
- Make compiler cache access key-aware so shared caches cannot return stale extension geometry when provider versions change; direct legacy `GeometryCache` definition methods remain available for pure-source callers.
- Move ResourceGraph geometry ids to canonical `g2` build keys. Extension-containing graphs remain renderer-safe baked `mesh` definitions while provider version provenance still invalidates the resource id deterministically.
- Introduce `anyo.geometry/1` as the explicit geometry build ABI. Safety limits remain validation policy rather than identity noise; bump the ABI only when equal canonical geometry is intentionally allowed to compile with changed semantics.
- Preserve World 0.8/0.9 authoring schemas and Sekai64 behavior; this milestone changes identity/cache correctness, not rendered geometry or public world syntax.

## 0.11.0-rc.32

### Universal Geometry Step 8 — namespaced geometry extension contract

- Add a trusted-host `GeometryExtensionRegistry` and namespaced provider contract (`namespace:name`) so new geometry algorithms can live outside Anyo Core without teaching renderers semantic object kinds.
- Keep extension authoring code-free: World 0.9 accepts only a strict generic extension envelope (`kind`, optional JSON `params`, and existing surface policies); world JSON never imports packages or executes provider code.
- Add explicit provider register/resolve/unregister lifecycle, namespace/kind ownership checks, clean missing-provider diagnostics, and preserve the low-level non-namespaced custom-kind API for backward compatibility.
- Allow `GeometryCompiler`, `ResourceGraphBuilder`, and `createWorld()` to receive trusted providers. Extension kinds compile through the existing canonical geometry context and can compose with ordinary operators.
- Bake every extension-containing ResourceGraph expression to the built-in indexed `mesh` contract before renderer realization, so Sekai64 and other adapters remain extension-agnostic. Procedural collision uses the same host compiler.
- Keep provider identity/version available for diagnostics; deterministic provider provenance/cache identity is intentionally finalized in Universal Geometry Step 9.
- Keep World 0.8 byte-identical, add no runtime dependencies, and leave `@blcklab/sekai64@0.8.0-rc.56` unchanged.

## 0.11.0-rc.31

### Universal Geometry Step 7 — generic scalar fields

- Add reusable top-level World 0.9 `fields` resources implementing renderer-neutral `position -> value` math: `constant`, `gradient`, `distance`, `radial`, deterministic `noise`, `add`, `multiply`, `min`, `max`, `invert`, and `clamp`.
- Resolve named and nested field references to canonical field content before geometry hashing, detect cyclic references, and enforce the existing geometry definition depth/node safety limits.
- Add the generic source-free `displace` operator, driven by any inline or reusable field, with displacement along vertex normals or the local X/Y/Z axes.
- Reuse Anyo's established deterministic 3D fBm sampler for field noise; no second noise engine or renderer-specific procedural system is introduced.
- Keep fields authoring-only: they do not become ResourceGraph nodes, and Sekai64 continues to receive ordinary finalized `GeometryMesh` data only.
- Namespace reusable fields across native Object 0.1 imports and rewrite nested field references plus `displace.field` use-sites during instantiation.
- Keep World 0.8 byte-identical, add no runtime dependencies, and leave `@blcklab/sekai64@0.8.0-rc.56` unchanged.
- Namespaced geometry extensions remain intentionally deferred to Universal Geometry Step 8.

## 0.11.0-rc.30

### Universal Geometry Step 6 — reusable profile resources

- Add reusable top-level World 0.9 `profiles` resources and allow generic `extrude.profile`, `sweep.profile`, `sweep.profileStations[].profile`, and `loft.sections[].profile` sites to reference them by ID while preserving inline profile authoring.
- Resolve profile references through the existing canonical contour normalizer before dependent geometry hashing, so equivalent inline/named profiles share geometry identity and profile edits invalidate dependent geometry deterministically.
- Preserve the established profile topology implementation, including canonical winding, holes, self-intersection checks, topology compatibility, extrusion, variable-profile sweep, and loft behavior; no second profile engine is introduced.
- Keep profiles authoring-only: they do not become ResourceGraph runtime nodes and Sekai64 continues to receive ordinary finalized `GeometryMesh` resources only.
- Namespace reusable profiles across native Object 0.1 imports and rewrite local extrude/sweep/station/loft references safely during instantiation.
- Keep construction-trim profile authoring inline-only in this step because that architecture lowering path does not own profile-resource context.
- Keep World 0.8 byte-identical, add no runtime dependencies, and leave `@blcklab/sekai64@0.8.0-rc.56` unchanged.
- Generic scalar fields remain intentionally deferred to Universal Geometry Step 7.

## 0.11.0-rc.29

### Universal Geometry Step 5 — reusable curve resources

- Add reusable top-level World 0.9 `curves` resources and allow generic `sweep.path` / path-array consumers to reference them by ID while preserving inline curve authoring.
- Add renderer-neutral analytic `arc`, `circle`, and `helix` authoring that deterministically lowers into the established sampled polyline evaluator/frame system rather than creating a second curve engine.
- Resolve curve references by normalized content before geometry hashing, so equivalent inline/named curves share geometry identity and curve edits invalidate dependent geometry deterministically.
- Keep curves authoring-only: they do not become ResourceGraph runtime nodes and Sekai64 continues to receive ordinary finalized `GeometryMesh` resources only.
- Namespace reusable curves across native Object 0.1 imports and rewrite local sweep references safely during instantiation.
- Keep World 0.8 byte-identical, add no runtime dependencies, and leave `@blcklab/sekai64@0.8.0-rc.56` unchanged.
- Reusable profiles remain intentionally deferred to Universal Geometry Step 6.

## 0.11.0-rc.28

### Universal Geometry Step 4 — arbitrary indexed-mesh escape hatch

- Add built-in renderer-neutral `mesh` geometry for arbitrary JSON-authored indexed triangle lists, so unsupported shapes can enter the same canonical Anyo geometry pipeline without a new core primitive or Sekai64 feature.
- Author raw positions/indices directly and optional per-vertex `attributes` (`normals`, `uvs`, `tangents`, `colors`) plus semantic/material `groups`. Top-level `normals` remains the established normal-generation policy, avoiding an API collision with raw vertex normals.
- Validate topology, index ranges, attribute widths, groups, and global vertex/index safety limits before typed-array allocation; automatically choose Uint16 or Uint32 indices from vertex count.
- Reuse existing surface policies so missing normals/UVs/tangents can be generated explicitly, and reuse the rc.26/rc.27 operator pipeline unchanged so arbitrary meshes can be transformed/deformed/composed like every other geometry source.
- Extend strict World 0.9 geometry schema with the universal mesh form while keeping World 0.8 byte-identical.
- Preserve renderer neutrality and zero runtime dependencies; Sekai64 remains unchanged at rc.56.
- Step 5 owns reusable curve resources; this step does not introduce SDF/voxel/remeshing or semantic object geometry.

## 0.11.0-rc.27

### Universal Geometry Step 3 — core universal modifier set

- Expand the generic source-free operator registry from `transform` / `taper` / `twist` to `bend`, `mirror`, deterministic `noise`, baked-mesh `array`, and conservative attribute-preserving `weld`.
- Refactor the mature legacy `bend`, `mirror`, and `noise` geometry kinds to share the exact same normalization/application functions as pipeline operators; no duplicate deformation algorithms are introduced.
- Keep the existing `layoutGeometryArray()` / ResourceGraph instance-array path unchanged for efficient scene repetition. The new `array` operator intentionally bakes copies into one mesh so later operators can deform/weld the combined result, and it is bounded by both instance and mesh safety limits.
- Add `weld` as the only new mesh algorithm in this step. It merges position-near vertices only when all authored vertex attributes match exactly, preserving UV seams, hard normals, tangent handedness, vertex colors, material groups, and triangle order.
- Extend strict World 0.9 pipeline schemas for all eight built-in operators while leaving World 0.8 unchanged.
- Preserve renderer neutrality: every operator resolves to the existing validated `GeometryMesh` contract; Sekai64 remains unchanged.
- Step 4 owns the arbitrary indexed-mesh escape hatch; this release does not add a new semantic object primitive or arbitrary-mesh authoring kind.

## 0.11.0-rc.26

### Universal Geometry Step 2 — generic operator pipeline

- Add built-in `pipeline` geometry: one normalized `source` plus ordered source-free `modifiers[]`, compiled entirely to the existing renderer-neutral `GeometryMesh` contract.
- Add the generic `GeometryOperatorCompiler` registry, `GeometryOperatorContext`, `GeometryCompiler.registerOperator()`, `normalizeOperator()`, `applyOperator()`, and public `applyGeometryOperator()` helper.
- Seed the operator registry with `transform`, `taper`, and `twist` only; Step 3 owns expansion to the broader universal modifier set.
- Refactor legacy nested `transform` / `taper` / `twist` kinds to share the same normalization and mesh-operation functions as the new operator path, preventing parallel deformation implementations.
- Preserve legacy nested modifier JSON unchanged while World 0.9 gains strict `pipeline` and source-free operator schemas; World 0.8 remains schema-byte-compatible and accepts the generic kind through its existing extensible geometry definition.
- Operator order is part of canonical geometry hashing; operator stacks use the established `maxModifierDepth` safety limit.
- ResourceGraph tracks the pipeline source as the only geometry dependency; operators remain descriptors, not resource nodes.
- No Sekai64 change and no runtime dependency addition.

## 0.11.0-rc.25

### Universal Geometry Step 1 — canonical pipeline contract

- Formalize the established geometry compiler as one canonical build pipeline without replacing mature rc.24 geometry algorithms.
- Add additive `GeometrySource` and `GeometryOperator` public contracts; existing `GeometryDefinition` authoring remains source-compatible.
- Add canonical `GeometryBuildContext` while retaining `GeometryCompileContext` as a compatibility alias for existing custom kind compilers.
- Add `GeometryCompiler.build()` / `buildGeometry()` returning the normalized source, deterministic geometry key, and final validated `GeometryMesh` together.
- Route existing `compile()` / `compileGeometry()` through the same internal build path so normalization, hashing, caching, surface policy, and validation cannot diverge.
- No World schema, Sekai64, geometry-kind, topology, or rendering behavior change is part of this step.

## 0.11.0-rc.24

### Final Modeling Completeness & Portfolio Freeze candidate

- Add generic `loft` geometry for deterministic multi-profile skinning along local Z, including compatible profile holes, section scale/rotation/offset, caps, semantic side/cap groups, generated UVs, normals/tangents reuse, and geometry safety limits.
- Extend generic `sweep` with optional `profileStations` so compatible profiles can morph and change scale, rotation, and offset along normalized path distance while preserving transported curve frames.
- Keep both features renderer-neutral: they compile to the existing indexed `GeometryMesh` contract and require no Sekai64 renderer changes.
- Keep semantic object systems out of Anyo. Trees, roots, vines, flowers, furniture, architecture, and sculptures remain compositions built from generic geometry.
- World 0.9 schema now exposes `loft` and `sweep.profileStations`; World 0.8 remains unchanged.
- Final-freeze geometry regression suite covers deterministic hashing, topology compatibility, holes, closed-sweep seam continuity, caps, generated UVs, tangents, and safety bounds.
- Development compatibility baseline moves to Sekai64 `0.8.0-rc.56`; optional peer range is unchanged.

## 0.11.0-rc.23

- Add renderer-neutral `environment.imageQuality.preset` values: `world`, `character`, and `product`; explicitly authored image-quality fields still win over preset defaults.
- Expose Sekai64-supported `fxaa-high` anti-aliasing and `surfaceDetail` (`off | balanced | high`) through Anyo's authoring contract and World 0.6-0.9 schemas.
- Keep presets scoped to image quality only: lighting, tone mapping, post-processing, materials, MToon outlines, and provider semantics remain world/renderer owned.
- Sekai64 handoff strips the semantic `preset` token after Anyo resolves it into concrete renderer-neutral quality fields. Validated against Sekai64 rc.55.

## 0.11.0-rc.22

- Add a renderer-neutral runtime environment surface for live sky palette, ambient light, and directional-sun state without rewriting authored World JSON.
- `World.setEnvironmentRuntimeState()` supports partial runtime updates for background/sky colors, sun direction/intensity, ambient light, and authored sun light position/color/intensity; `resetEnvironmentRuntimeState()` restores the authored presentation.
- Runtime environment overrides survive renderer replacement/rebuild within the same loaded world and remain outside World 0.8/0.9 schemas.
- The Sekai64 adapter updates its existing ambient/directional light nodes in place and refreshes the procedural background only when visible baked-sky inputs change; dynamic clouds consume the current runtime sun direction/intensity.
- No SiriusX, Helios, Luna, weather, Vue, or host-package semantics were added to Anyo. Validated against Sekai64 rc.54.

## 0.11.0-rc.21

- Restore procedural-sky visual backward compatibility: authored/static worlds remain on Sekai64's baked procedural-sky path even when the renderer also exposes dynamic cloud capability.
- Runtime clouds are now an explicit override: the first `World.setProceduralCloudState()` call switches only that world session to Sekai64's dynamic overlay, while `resetProceduralCloudState()` restores the authored baked sky.
- Add an optional renderer reset hook so adapters can restore authored presentation without mutating World JSON or recompiling scene geometry.
- Preserve World 0.8/0.9 schemas and all generic runtime cloud authoring controls.

## 0.11.0-rc.20

- Extend the renderer-neutral runtime procedural-cloud state with `horizonExtension`, `horizonCompression`, and `horizonAtmosphericFade`.
- These generic controls let host/world data remove visible mathematical-horizon cutoffs while keeping the cloud layer document-neutral and renderer-independent.
- No World 0.8/0.9 schema changes and no weather/astronomy/provider dependency.
- Validated against Sekai64 rc.52; ordinary world geometry remains unaffected because the renderer realizes the continuation in its background pass.

## 0.11.0-rc.19

- Finalize the renderer-neutral procedural-cloud authoring contract so hosts/worlds can tune appearance without changing Anyo or Sekai64.
- Extend runtime cloud state with independent detail offset/evolution plus bounded macro/detail scale, detail amount, edge softness, warp, horizon presence/softness, lighting response, and cloud colors.
- Old callers that only supply `offset`/`evolution` remain compatible: detail motion follows the macro channel unless explicitly overridden.
- Runtime cloud updates remain document-neutral, survive renderer replacement, and do not change World 0.8/0.9 schemas.
- Validated against Sekai64 rc.51, where these generic controls are realized identically by WebGL2 and WebGPU.

## 0.11.0-rc.18

- Added runtime-only procedural cloud state through the existing renderer-neutral `World` runtime surface: `setProceduralCloudState()` and `resetProceduralCloudState()`.
- Runtime cloud updates support generic `enabled`, `coverage`, `density`, `scale`, `seed`, `offset`, and `evolution` values without rewriting authored World JSON.
- The Sekai64 adapter now uses renderer-native dynamic clouds when available and keeps the existing baked `createProceduralSky()` cloud path as a compatibility fallback.
- Dynamic cloud overrides survive renderer replacement/rebuild and reset cleanly to the authored procedural-sky cloud state.
- World 0.8 and World 0.9 schemas are intentionally unchanged; no SiriusX, Vue, weather-package, or other domain dependency was added.

## 0.11.0-rc.17

- Add the generic runtime `World.setPointFieldPoints()` / `resetPointFieldPoints()` hot path for provider-driven updates to an existing `anyo.pointField` without mutating authored World JSON.
- Runtime point-field overrides are reapplied after renderer replacement/rebuild and remain independent of provider packages.
- Extend `RendererAdapter` with optional synchronous `applyRuntimePointFields()`; the Sekai64 adapter maps updates into native `PointField.setPoints()`.
- Allow runtime updates to temporarily use zero points while preserving the authored non-empty point-field contract.
- Move the development/test Sekai64 baseline to `0.8.0-rc.47`; the optional peer range remains unchanged.
- World 0.8 and World 0.9 schema files remain byte-identical.

# Changelog

## 0.11.0-rc.39

- Upload authored and live procedural skies at half-float display-linear precision, preserving the accepted palette and avoiding duplicate tone mapping.
- Require Sekai64 0.8.0-rc.58 or compatible newer 0.8 releases when using the optional Sekai64 adapter.

## 0.11.0-rc.16

- Added the generic built-in `anyo.pointField` component through the existing namespaced component extension surface; World 0.8 and World 0.9 schema bytes remain unchanged.
- Point fields support `world` and `directional` spaces plus per-point position, color, pixel size, and intensity with bounded validation and a 100,000-point authoring limit.
- The Sekai64 adapter realizes point fields through the optional native `PointField` capability when available and emits one compatibility diagnostic instead of breaking older Sekai64 installations.
- Updated the development/test Sekai64 baseline to `0.8.0-rc.46` while preserving Anyo's broad optional peer range.
- No SiriusX, Helios, Luna, astronomy, or other domain-package dependency was added to Anyo.

## 0.11.0-rc.15

### World 0.9 Step 12 — Procedural Sky Adapter Fix

- Fixed the Sekai64 procedural-sky adapter so an enabled sky remains the rendered background independently of procedural star density.
- Disabling stars, omitting stars, or setting star density to zero no longer hides an otherwise valid procedural sky.
- Kept procedural sun/cloud generation and star generation unchanged; this release only corrects background ownership in the existing adapter path.
- Added runtime regression coverage for no-stars, disabled-stars, and zero-density-stars sky configurations.
- Preserved the frozen World 0.8 schema and all accepted World 0.9 authoring contracts.

## 0.11.0-rc.14

- Final Quality Pass Q3: add deterministic World 0.9 area scatter authoring as a normalization-time placement primitive beside `repeat`.
- Support bounded rectangle, circle, and polygon XZ areas with stable seeded placement, existing transform-variation vocabulary, optional deterministic `minDistance`, and explicit unsatisfiable-density failure.
- Expand scatter into ordinary entities/composition instances with generated authoring provenance; preserve native-object/import/bundle behavior without adding a renderer or frame-time subsystem.
- Keep reusable prefab/composition/Object roots scatter-free, reject `repeat + scatter` and surface-placement scatter in v1, and leave World 0.8 unchanged.
- Add focused schema/semantic/normalization/bundle/provenance tests and World 0.9 authoring documentation.

## 0.11.0-rc.13

- Final Quality Pass Q2: add generic World 0.9 procedural vertex-color authoring to the existing renderer-neutral geometry compiler.
- Add bounded `constant`, local-bounds `gradient`, and deterministic seeded `noise` modes; authored hex colors are converted from sRGB to linear RGBA vertex-buffer values.
- Reuse the existing geometry noise sampler, preserve source vertex colors through deformation/transform/CSG and surface-attribute regeneration, and allow an outer geometry node to intentionally regenerate its own color policy.
- Keep Sekai64 unchanged: Anyo already forwards `GeometryMesh.colors`, while accepted Sekai64 rc.43 WebGL2/WebGPU shaders multiply material base color × vertex color × base-color texture.
- Add schema/semantic/compiler/resource-adapter/declaration regressions plus focused geometry documentation while keeping World 0.8 unchanged.

## 0.11.0-rc.12

- Final Quality Pass Q1: add renderer-neutral World 0.9 spotlight authoring through the existing generic `type: "light"` contract.
- Add `lightType: "spot"`, required local-space `direction`, bounded `innerCone`/`outerCone`, compiled primitive propagation, renderer capability gating, and incremental-content tracking.
- Map authored spot lights to the existing Sekai64 rc.43 `SpotLight` implementation without modifying Sekai64.
- Report explicit Sekai64 diagnostics when spot shadows or configurable spot decay are requested because those behaviors are not rendered by the accepted rc.43 baseline.
- Add focused spotlight schema/runtime/adapter/regression tests and lighting documentation while keeping World 0.8 and existing ambient/directional/point lights unchanged.

## 0.11.0-rc.11

- World 0.9 Step 11: make `compositions` + `composition` the canonical new-authoring primitive while preserving legacy `prefabs` + `use` compatibility.
- Add a minimal deterministic composition parameter interface: typed `parameters` map names to RFC 6901 template paths and instance `arguments` reuse the existing template-override machinery without expressions or scripting.
- Support inherited parameters plus `string`, `number`, `boolean`, `vec2`, `vec3`, `material`, and `asset` values; preserve explicit override/instance-field precedence.
- Preserve Object 0.1/import/bundle behavior, including namespace rewriting for imported resource-typed parameter defaults and arguments.
- Add schema/runtime/declaration/regression coverage while keeping World 0.8 and legacy prefab runtime behavior unchanged.

## 0.11.0-rc.10

- World 0.9 Step 10: standardize a small shared metadata core (`id`, `title`, `description`, `author`, `license`, `tags`, `thumbnail`, `repository`, `homepage`) while preserving additional project/tool metadata.
- Tighten proven built-in World 0.9 authoring structures so common typos such as material `roughnes` are rejected, while intentional `data`, `extensions`, asset `options`, and registered custom entity/component payloads remain extensible.
- Share metadata validation with native Object 0.1 documents and add compatibility tests for custom extension schemas and registered custom entity payloads.
- Keep World 0.8 and runtime rendering/geometry/construction behavior unchanged.

## 0.11.0-rc.9

- World 0.9 Step 9: replace the generic construction object schema with strict discriminated variants for all 12 public construction types derived from the rc.8 architecture runtime.
- Strongly schema wall openings, slabs/panels, columns/beams, stairs, railing/trim paths, roofs, and standalone door/window openings while leaving relationship and dynamic safety rules to the existing architecture validator/lowerer.
- Add paired valid/invalid authoring fixtures for every construction type and contract tests proving strict unknown-field rejection, exact public-field coverage, wall-opening discrimination, unchanged runtime lowering, and semantic-only constraint enforcement.
- Keep construction runtime behavior and World 0.8 unchanged.

## 0.11.0-rc.8

- World 0.9 Step 8: replace the generic geometry object schema with strict discriminated variants for all 22 public built-in geometry kinds derived from the rc.7 runtime/compiler.
- Strongly schema primitive, profile/extrusion/sweep, modifier, boolean, curve, normal, UV, quality, tangent, and safety-bounded segment fields while leaving cross-field/topology constraints to the existing semantic/compiler validation where JSON Schema would be misleading.
- Add paired valid/invalid authoring fixtures for every built-in geometry kind and contract tests that verify exact runtime/schema kind coverage, strict unknown-field rejection, runtime compilation of valid fixtures, and semantic-only constraint enforcement.
- Keep geometry runtime behavior and World 0.8 unchanged.

## 0.11.0-rc.7

- World 0.9 Step 7: add deterministic modular-to-standalone bundling with `bundleResolvedWorldDocument()` and `bundleWorldDocument()`.
- Bundled output removes external Anyo JSON `imports`, preserves namespace-qualified reusable resources/compositions and provenance, and canonicalizes object-key ordering for reproducible serialization.
- Add round-trip tests proving modular and bundled worlds normalize/compile equivalently and that bundled worlds load without any external Anyo JSON document dependency.

## 0.11.0-rc.6

- Instantiate resolved native Anyo Object imports through ordinary namespaced assets, materials, geometries, compositions, entities, components, and collision paths.
- Lower public import aliases to deterministic generated root compositions while keeping Sekai64 and other renderers unaware of source-document modularity.
- Preserve imported-template source-document provenance on compiled authoring references for editor/tooling diagnostics.
- Reject import-alias/local-composition ambiguity and deterministic generated-resource conflicts instead of silently overwriting content.
- Preserve legacy worlds exactly when no imports exist; Step 6 is a structural no-op for non-modular documents.
- Keep authoring `imports` declarations in the runtime-lowered document; deterministic removal/flattening remains Step 7.

## 0.11.0-rc.5

- Add World/Object import declarations and a platform-neutral recursive document resolver for World 0.9.
- Preserve imported-document source ownership for relative URL resolution, deterministic alias namespaces, cycle detection, duplicate-alias diagnostics, and optional sha256 integrity verification.
- Integrate the resolver into World URL loading without exposing import concerns to renderer packages.

## 0.11.0-rc.4

- Add the native declarative Anyo Object 0.1 schema and public TypeScript contract.
- Add standalone object validation that reuses the existing World 0.9 resource/entity semantics without import resolution.
- Export the Object 0.1 schema at `@blcklab/anyo/schema/object/0.1`.

## 0.11.0-rc.3

### World 0.9 pre-freeze — Step 3

- Added optional `exploration.spawn.rotation` as Euler radians `[x, y, z]` in the World 0.9 schema and public TypeScript contract.
- Added detailed validation for malformed spawn rotation vectors while preserving position-only spawn behavior.
- Applied authored spawn orientation through the renderer-neutral camera adapter using the established Anyo Euler mapping (`yaw = y`, `pitch = x`).
- Synchronized the built-in first-person controller with authored spawn orientation so the first look input does not jump back to a stale pre-spawn yaw/pitch.
- Kept World 0.8 schema byte-for-byte unchanged and preserved authored active-camera precedence.

## 0.11.0-rc.2

### World 0.9 pre-freeze — Step 2

- Aligned existing public World 0.9 entity fields across JSON Schema, TypeScript, detailed validation, semantic validation, and normalization coverage.
- Added explicit schema/validation contracts for `instanceId`, JSON-Pointer `overrides`, entity `loading`, `exploration.mode`, and `exploration.character`.
- Fixed the World 0.9 entity root contract so pure `composition` instances are valid alongside `type` and legacy `use`.
- Added the missing public `EntityDefinition.extensions` TypeScript field to match the existing schema/semantic contract.
- Added dedicated contract-drift fixtures/tests while preserving World 0.8 unchanged.

## 0.11.0-rc.1

### World 0.9 pre-freeze — Step 1

- Added `schemas/world-0.9.schema.json` as a 0.8-equivalent World 0.9 baseline without changing the 0.8 schema.
- Added public `@blcklab/anyo/schema/0.9` export and World 0.9 recognition across validation, migration pass-through, schema composition, procedural resources, and procedural collision compilation.
- Kept World 0.9 field-alignment, imports, native object documents, strict authoring, and other new authoring features deferred to their dedicated milestone steps.
- Aligned the development Sekai64 baseline to `0.8.0-rc.43` for compatibility verification.

# 0.10.0-rc.14 — final package hardening

- Disabled generated JavaScript and declaration source maps in published build outputs so `npm pack` no longer includes generated `dist/**/*.map` artifacts.
- Added an explicit package-verification guard that fails if any generated source map enters the npm tarball.
- No runtime, schema, renderer, ResourceGraph, world-authoring, or visual behavior changed; Sekai64 remains `0.8.0-rc.43`.

# 0.10.0-rc.13 — integrated world-quality showcase

- Added the Step 12 Asterfall Research Garden showcase: one coherent twilight world combining the accepted material-detail, water, procedural stars, authored/distant clouds, atmosphere, particles, alpha-masked vegetation, deterministic repeat variation, procedural rocks, PBR architecture, glass/metal/wood/concrete, wet surfaces, shadows, SSAO, and bloom.
- Added an integrated WebGL2/WebGPU Sekai64 adapter regression smoke for the exact same authored world.
- No new engine subsystem, schema feature, decal implementation, or generic volume implementation was introduced.
- `@blcklab/sekai64` remains `0.8.0-rc.43`; this checkpoint changes Anyo example/integration source only.

# 0.10.0-rc.12 — generic cloud quality showcase

- Added `examples/step-10-cloud-quality`, an authored anime-cinematic cumulus overlook built entirely from the existing generic `lathe`, `noise`, material, composition, ResourceGraph, and runtime-transform boundaries.
- The showcase uses shared large/medium/small lobe resources, intentionally broad low profiles plus `startCap` material bindings for cooler flatter bases, and ordinary PBR/sheen response for sunlight and atmosphere integration.
- Natural drift is authored with the existing `anyo.animation` property-track contract and the frozen `@blcklab/anyo-animation@0.1.3` runtime; no second cloud animation system is introduced.
- ResourceGraph validation confirms three reusable cloud meshes feed 24 cloud-lobe instances across the three showcased formations instead of baking unique geometry per cloud.
- No `CloudRenderer`, `CloudEntity`, `CloudSystem`, cloud-specific primitive, or new Anyo schema vocabulary was added.
- Pairs with `@blcklab/sekai64@0.8.0-rc.43`, which improves the existing distant procedural-sky cloud resource with multi-scale structure and warm/cool directional shading.

# 0.10.0-rc.11 — procedural night-sky star intent

- Extended the existing renderer-neutral procedural sky contract with optional deterministic `stars` intent: density, intensity, brightness variation, size variation, color-temperature variation, and seed.
- Star authoring remains inside `environment.sky`; no `StarSystem`, star entity type, particle-emitter branch, or backend-specific point-count/shader controls were introduced.
- Existing procedural skies without `stars` remain unchanged. A present stars block is enabled by default unless `enabled: false`; zero density keeps the background path inactive.
- The Sekai64 adapter reuses the existing procedural environment resource and requests its generic background presentation only for an active star field.
- Added `examples/step-09-night-sky`, an ordinary `0.8` world focused on moving-camera star stability and night exposure.
- Pairs with `@blcklab/sekai64@0.8.0-rc.42`, which owns deterministic HDR star generation and one camera-direction environment-background draw for both WebGL2 and WebGPU.

# 0.10.0-rc.10 — generic water quality intent

- Extended the existing renderer-neutral `water` material style with optional `waveScale`, `waveStrength`, `waveSpeed`, `flowDirection`, and `foamStrength` author intent; no `WaterSystem` or new package was introduced.
- `waveStrength` remains optional. Omitted/zero values preserve the pre-Step-08 static-water path for backward compatibility.
- Water motion participates in ordinary material normalization, schema validation, ResourceGraph identity, and Sekai64 material realization.
- Added a focused Step 8 JSON showcase for pool, lake, river, and calm-ocean surfaces using PBR transmission/IOR plus the same generic water shading contract.
- Pairs with `@blcklab/sekai64@0.8.0-rc.41`, where animation time, multi-scale surface-normal motion, Fresnel/specular response, environment reflection, and backend execution remain renderer-owned.
- Scene-color refraction, ocean FFT simulation, a dedicated water pass, and depth-buffer reconstruction are deliberately outside this lightweight milestone step.

# 0.10.0-rc.9 — generic particle quality intent

- Added optional renderer-neutral `anyo.vfx.overLife` controls for size, opacity, color, and rotation using normalized particle lifetime; no second animation system was introduced.
- Legacy `size: { start, end }` authoring remains accepted and is canonically interpreted as size-over-life, preserving the existing JSON surface while fixing the Step 4 static-range approximation.
- The Sekai64 adapter forwards the generic over-life curves to the renderer for both WebGL2 and WebGPU; distance density/fade policy remains renderer-owned and no backend distances/counts were added to world JSON.
- Added a Step 5 particle-quality showcase using the same generic `anyo.vfx` contract.
- Pairs with `@blcklab/sekai64@0.8.0-rc.39`. True depth-aware soft intersection was investigated and deliberately deferred because the current single main pass would require an opaque-depth resolve / separate transparent particle pass.

# 0.10.0-rc.8 — generic particle rendering integration

- Realizes compiled generic `anyo.vfx` emitters through Sekai64 `ParticleEmitter` without adding a second particle API, effect-specific system, or per-particle scene nodes.
- The renderer adapter maps deterministic emission/spawn/motion/size/opacity/rotation/importance/local-world intent into the shared Sekai64 WebGL2/WebGPU instancing path and exposes renderer-owned `particleQuality` policy outside world JSON.
- Preserves the legacy direct VFX `texture` URL escape hatch while new emitters can reuse ordinary Anyo materials and ResourceGraph assets.
- Added one generic showcase authoring dust, rain, snow, embers, and fireflies with the same `anyo.vfx` contract and no semantic VFX presets.
- Pairs with `@blcklab/sekai64@0.8.0-rc.38`. Soft particles and over-life appearance curves remain intentionally deferred to Step 5.

# 0.10.0-rc.7 — generic particle-emitter data model

- Promoted the existing `anyo.vfx` sprite-particle contract into a first-class compiled component instead of introducing a second particle API or package.
- Added deterministic emitter seed, vector initial velocity, acceleration, gravity, drag, `point`/`box`/`sphere`/`surface` spawn intent, opacity, rotation, material reuse, and generic 0..1 importance intent.
- Canonical compiled emitter data receives deterministic defaults while legacy `preset`, scalar `speed` + `direction`, `texture`, and linear `size` fields remain supported for older worlds.
- Particle appearance material references reuse the existing ResourceGraph material/asset path; simulation values intentionally stay outside ResourceGraph identity.
- No Sekai64 particle rendering, GPU simulation, soft particles, effect-specific branches, or new particle package is included in this step.

# 0.10.0-rc.6 — generic height detail intent

- Extended the existing renderer-neutral `material.detail` contract with optional `heightTexture` and bounded `heightScale` intent.
- Height maps participate in schema validation, asset validation, ResourceGraph dependencies/content identity, and Sekai64 resource realization.
- Existing materials remain unchanged when `detail` is absent; no renderer algorithm or quality-loop control was added to Anyo JSON.
- Pairs with `@blcklab/sekai64@0.8.0-rc.37` for lightweight parallax and renderer-owned specular stabilization.

## 0.10.0-rc.5 — pixel-level material detail

- Added optional generic `material.detail` semantics for high-frequency normal and roughness detail.
- Added deterministic normalization and validation for detail scale, tangent-space normal strength, and roughness blend strength.
- Added nested detail texture asset validation and ResourceGraph dependency/content-identity integration.
- Sekai64 realization forwards detail textures through both direct and ResourceGraph-backed material paths.
- Existing worlds and materials remain unchanged when `detail` is omitted.

## 0.10.0-rc.4 — generic realism authoring foundation

- Added deterministic `repeat.variation` for author-time position, rotation, and scale variation without per-frame runtime cost.
- Variation is seeded and identity-stable so repeated vegetation, rocks, props, clouds, debris, and architectural details remain reproducible.
- Added generic material `textureTransform` authoring with UV scale, offset, and rotation, realized by Sekai64 WebGL2/WebGPU.
- Added renderer-neutral `textureWrap` (`clamp-to-edge`, `repeat`, `mirror-repeat`, including per-axis control) so transformed UVs can intentionally tile instead of clamping at the 0–1 range.
- Kept the feature renderer-neutral and object-agnostic: no tree, cloud, rock, weather, or realism-specific engine systems were introduced.
- Added validation for bounded variation ranges, safe non-zero texture scales, and valid texture wrap modes.

## 0.10.0-rc.3 — first-class browser-native Web Surface overlay

- Add `presentation.type: "overlay"` as the canonical browser-native DOM/iframe-over-canvas presentation contract.
- Overlay presentation may declare a stable logical CSS `resolution`; camera distance changes projection without changing responsive page layout.
- Omitted `renderMode` routes overlay presentation directly to the existing `dom-overlay` runtime. Existing `renderMode: "dom-overlay"` remains backward-compatible.
- Keep the boundary explicit: overlay surfaces are not renderer-depth-tested; physical depth/occlusion remains `presentation.type: "texture"`.

## 0.10.0-rc.3-dev.25 — stable DOM Web Surface logical viewport

- Managed DOM Web Surfaces that declare `presentation.resolution` now keep that authored logical CSS viewport fixed while camera projection changes.
- Camera distance changes only the projective transform/onscreen size; it no longer changes the iframe/application layout viewport and therefore does not trigger distance-driven responsive reflow.
- Legacy DOM surfaces without `presentation.resolution` preserve projected-pixel sizing for compatibility.
- No world placement, four-corner homography, or nested-root origin math changed from dev.24.

# 0.10.0-rc.3-dev.24

- Fixed managed DOM Web Surface placement when the overlay root is nested inside a non-zero-offset host such as World Loader. Viewport-projected monitor corners are now localized against the DOM root bounds before the projective transform is applied, so windowed and fullscreen presentation share the same coordinate space.
- Added regression coverage for custom overlay roots whose viewport origin is not `(0, 0)`.

# 0.10.0-rc.3-dev.23

- Preserve high-precision projective CSS matrix coefficients for DOM Web Surfaces so oblique monitor placement does not drift or peel away from the projected plane.
- Add a regression that maps all four transformed DOM corners back to the projected surface within 0.01 px.

# 0.10.0-rc.3-dev.22

- Fix managed DOM Web Surface placement at oblique camera angles by projecting all four plane corners and applying a projective CSS matrix.
- Preserve the existing renderer-neutral Web Surface contract and DOM fallback semantics; this does not add DOM depth testing.

# 0.10.0-rc.3-dev.21

Generic semantic compositions S23 for world schema 0.8.

- Add top-level `compositions` plus entity `composition` references as a clear schema-0.8 authoring surface for reusable semantic subtrees.
- Reuse the existing prefab/template expansion machinery internally rather than creating a second scene ownership system. Composition roots normalize to ordinary renderer-neutral `group` entities.
- Support nested compositions, legacy prefab children, JSON-Pointer `overrides`, `repeat`, deterministic child id namespacing, stable authoring provenance, inheritance, cycle/depth diagnostics, and explicit dependency-graph tracking.
- Add stable transaction targeting for composition definitions through `compositionId`.
- ResourceGraph remains content-addressed: composition instances duplicate semantic transforms/instances, not geometry/material buffers. Runtime transforms remain outside composition/resource identity.
- Keep schema 0.7 and existing `prefabs` fully compatible. Compositions are opt-in schema 0.8 authoring only.
- No Sekai64, Player, VRM, animation, camera, collision, or renderer behavior changes.

# Changelog

## 0.11.0-rc.11

- World 0.9 Step 11: make `compositions` + `composition` the canonical new-authoring primitive while preserving legacy `prefabs` + `use` compatibility.
- Add a minimal deterministic composition parameter interface: typed `parameters` map names to RFC 6901 template paths and instance `arguments` reuse the existing template-override machinery without expressions or scripting.
- Support inherited parameters plus `string`, `number`, `boolean`, `vec2`, `vec3`, `material`, and `asset` values; preserve explicit override/instance-field precedence.
- Preserve Object 0.1/import/bundle behavior, including namespace rewriting for imported resource-typed parameter defaults and arguments.
- Add schema/runtime/declaration/regression coverage while keeping World 0.8 and legacy prefab runtime behavior unchanged.

## 0.11.0-rc.7

- World 0.9 Step 7: add deterministic modular-to-standalone bundling with `bundleResolvedWorldDocument()` and `bundleWorldDocument()`.
- Bundled output removes external Anyo JSON `imports`, preserves namespace-qualified reusable resources/compositions and provenance, and canonicalizes object-key ordering for reproducible serialization.
- Add round-trip tests proving modular and bundled worlds normalize/compile equivalently and that bundled worlds load without any external Anyo JSON document dependency.

## 0.10.0-rc.3-dev.20

- Fix semantic railing collision so swept top/mid rails are lowered into local path-segment AABBs instead of one giant AABB spanning the whole polyline.
- Preserve per-post railing colliders and existing wall/stair/floor collision semantics.
- Prevent mezzanine/atrium railings from creating invisible blocking volumes across open interior space.
- Add regression coverage proving the railing interior remains traversable while the physical rail segments still block.

## 0.10.0-rc.3-dev.19

- Fix ResourceGraph material texture binding for schema-0.8 worlds with multiple PBR texture dependencies.
- World-authored texture asset IDs are lowered to explicit content-addressed `AssetResource` IDs inside `MaterialResource` definitions.
- Sekai64 ResourceAdapter now resolves explicit texture `ResourceId` references before source-string fallbacks.
- Preserves legacy single-texture/source-string ResourceGraph material behavior.

# 0.10.0-rc.3-dev.18

## S20 — ResourceGraph-backed static model assets

- Route schema-0.8 static `type: "model"` entities with ordinary `model` assets (GLB/glTF/other registered static formats) through the existing `AssetResource -> InstanceResource` architecture instead of compiling duplicate legacy model primitives.
- Keep world 0.7 model semantics unchanged. VRM assets and `animated-model` assets deliberately remain on the established legacy/Player animation path so character fitting, humanoid targets, root motion, and MMORPG camera ownership are not changed.
- Reuse one content-addressed `AssetResource` across multiple semantic model instances; entity runtime transforms target the ResourceGraph instance and do not rebuild or replace the authored asset resource.
- Preserve optional authored model collision as an explicit bounds collider without introducing mesh physics.
- Connect Sekai64 ResourceGraph asset realization to the renderer's existing generic asset-loader registry. Each semantic asset instance receives its own loader-owned Node lifecycle while the registered loader/AssetManager remains responsible for format handling and underlying fetch caching.
- Do not add GLB/VRM semantics to Sekai64 core or construction semantics to the renderer.
- Prove coexistence of procedural geometry and ResourceGraph model assets while preserving Player/VRM as a regression boundary.

# 0.10.0-rc.3-dev.17

## S17 — lathe/revolve and generic shape deformation

- Add renderer-neutral `lathe` geometry that revolves a strictly ordered `[radius, height]` profile around local Y; quality presets resolve radial segments before hashing.
- Add optional deterministic lathe end caps plus semantic `surface`, `startCap`, and `endCap` groups for S13 material-region binding.
- Add generic `bend`, `twist`, and `taper` modifiers wrapping any existing `GeometryDefinition`; no vase/lamp/column/cloud/rock-specific primitive or renderer semantic is introduced.
- `bend` curves a chosen longitudinal axis toward an explicit perpendicular direction, `twist` rotates cross-sections across source bounds, and `taper` interpolates perpendicular scale from `startScale` to `endScale`.
- Preserve source UVs, colors, indices, and semantic groups through deformation; recompute normals/bounds and regenerate tangents when the source had tangent-space data.
- Normalize all modifier defaults before hashing and record every wrapped source as an explicit ResourceGraph dependency for deterministic targeted invalidation.
- Reuse existing `maxProfilePoints`, `maxCurveSegments`, `maxGeometryVertices`, and `maxModifierDepth` safety boundaries rather than adding an independent deformation budget.
- Prove schema-0.8 JSON composition of lathe+taper+twist+bend, shared content-addressed geometry, runtime-transform reuse, and S15 bounds collision.
- Keep Sekai64, Player/MMORPG camera, VRM, animation, and collision architecture unchanged.

# 0.10.0-rc.3-dev.16

## S16 — deterministic organic noise modifier

- Add built-in renderer-neutral `noise` geometry modifier wrapping any existing `GeometryDefinition`; no cloud/rock/mountain-specific primitive or renderer semantic is introduced.
- Implement a small dependency-free deterministic 3D value-noise/fBm field with signed 32-bit `seed`, `frequency`, `strength`, `octaves`, `lacunarity`, `persistence`, and sampling-space `offset`.
- Bound authored fBm layers to 1..16 and reuse the existing `maxModifierDepth` contract for nested modifier safety.
- Displace vertices along stable source surface normals, recompute bounds and normals after deformation, and regenerate tangents when the source carried tangent-space data. UVs, colors, indices, and semantic geometry groups remain preserved.
- Normalize all noise defaults before hashing so equivalent definitions share cache/resource identity; seed and offset changes deterministically produce new geometry identities.
- Record `noise.source` as an explicit ResourceGraph geometry dependency so targeted invalidation and resource DAG ordering remain correct.
- Prove schema-0.8 JSON-native reuse, runtime-transform-without-regeneration, and S15 bounds collision for noise-deformed geometry.
- Keep Sekai64, Player/MMORPG camera, VRM, animation, and world collision architecture unchanged.

# 0.10.0-rc.3-dev.15

## S15 — procedural collision lowering

- Add renderer-neutral procedural collision lowering from schema-0.8 geometry/construction entities into the existing `CompiledCollider` domain.
- Add additive `collisionPolicy: "none" | "bounds" | "semantic" | "parts"` authoring for procedural entities while preserving legacy `collision: boolean` behavior.
- Default collidable geometry entities to transformed bounds collision and collidable construction entities to semantic/part collision.
- Reuse S7 architecture lowering for walls, floors, stairs, railings, columns, beams, roofs, panels, and trims rather than creating collision-specific renderer objects.
- Preserve wall door/window voids by generating colliders from S7 solid parts instead of one whole-wall AABB.
- Lower procedural floors as `floor` colliders and stair parts as `stair` colliders so the existing exploration/XR collision systems can support and step on them.
- Reject `semantic`/`parts` collision for arbitrary geometry until a safe semantic decomposition exists; no triangle-mesh physics engine is introduced.
- Keep authored transform edits on the existing full-compile path for collidable entities so procedural collider bounds are rebuilt deterministically.
- Keep `@blcklab/anyo-player`, animation, camera, VRM, and Sekai64 package behavior unchanged.

# 0.10.0-rc.3-dev.14

## S14 — JSON-native procedural resources

- Added opt-in Anyo world schema `0.8` while keeping `0.7` as the default stable schema and preserving existing 0.7 behavior.
- Added reusable top-level `geometries`, inline/named `geometry` entities, semantic `materialBindings`, and `construction` entities that lower through the existing S7 architecture subsystem.
- Compile schema-0.8 procedural authoring into the existing S9-S13 `ResourceGraph`; ordinary applications no longer need a parallel handcrafted graph to realize procedural JSON entities.
- Preserve content-addressed geometry/material sharing and stable semantic instance identity instead of introducing procedural renderer primitives.
- Integrate compiled resource graphs into the existing Sekai64 renderer lifecycle and external-node identity path while keeping Sekai64 semantically ignorant of geometry/construction meaning.
- Extend runtime transform updates to ResourceGraph-backed instances without recompiling geometry. Multi-part S7 constructions preserve each part's authored offset while the owning entity moves.
- Add strict procedural-version, named-geometry, and material-binding reference validation while retaining automatic legacy migrations through world 0.7.
- Add S14 regression coverage for named reuse, inline geometry, material regions, architecture lowering, nested identity, runtime transforms, invalid references, and 0.7 compatibility.
- No `@blcklab/anyo-player`, animation, camera, VRM, collision, or Sekai64 package behavior is redesigned in S14. Procedural collision remains S15.

# 0.10.0-rc.3-dev.13

## S13 — semantic multi-material Sekai64 realization

- Added `InstanceResource.materialBindings`: semantic geometry-group name -> MaterialResource id.
- Material bindings are normalized, content-hashed, validated as explicit dependencies, and classified as stable `materials` deltas by S10.
- `Sekai64ResourceAdapter` now forwards Anyo `GeometryGroup` ranges to Sekai64 Geometry and realizes multiple material slots without duplicating geometry.
- Region bindings such as `front`, `top`, `bevel`, `holeSide:0`, and CSG provenance names map per semantic instance to Sekai64 material slots.
- Unknown region bindings and missing numeric slots fail closed with structured adapter errors.
- Material-region edits update an existing Mesh in place through S10/S11 while geometry handles remain shared/reused.
- Requires Sekai64 material draw-group support (`@blcklab/sekai64@0.8.0-rc.34-dev.4` compatible range).

# 0.10.0-rc.3-dev.12

Sekai64 realization adapter integration S12.

- Add `Sekai64ResourceAdapter` under the existing opt-in `@blcklab/anyo/renderer-sekai64` subpath; Anyo Core/resources remain renderer-neutral and Sekai64 does not depend back on Anyo.
- Map S11 `GeometryResource` handles to Sekai64 `Geometry`, `MaterialResource` handles to shared `StandardMaterial`, texture/image `AssetResource` handles to shared `Texture`, and semantic instances to non-owning `Mesh`/custom `Node` handles.
- Preserve S10/S11 stable instance identity: transform/frame updates mutate the existing Sekai64 node, geometry/material replacement swaps shared resources without disposing them from the mesh, and retirement remains owned by the S11 realizer.
- Preserve S5 transported tangent/normal/binormal frames when orienting path-aligned instances.
- Add explicit material-to-asset texture binding resolution, with a safe single-reference/single-dependency fallback and a caller resolver for ambiguous multi-texture materials.
- Add custom `prepareAsset` / `createAssetInstance` / `releaseAsset` hooks for model/VRM/GLB or custom asset pipelines without adding a new package.
- Add `createSekai64RendererResourceAdapter()` / native-access factory support so realized resource instances can participate in the existing Sekai64 external-node picking identity.
- Fail explicitly on unsupported multi-material Mesh instances rather than silently dropping semantic material slots; material-group rendering remains a renderer capability follow-up.
- Keep Sekai64 source, Player/MMORPG camera, World Loader, VRM animation, GLB loaders, and WebGPU/WebGL behavior unchanged in S12.

# 0.10.0-rc.3-dev.11

Renderer-neutral resource realization/cache lifecycle S11.

- Add `ResourceRealizer` / `createResourceRealizer()` under `@blcklab/anyo/resources` to execute S10 transition plans through adapter-owned `prepare`, `createInstance`, `updateInstance`, `removeInstance`, and `release` hooks.
- Keep all realized handles opaque and renderer-neutral; Anyo owns lifecycle ordering/cache identity only and does not allocate GPU or Sekai64 objects.
- Stage new non-instance resources and new semantic instances before committing the next graph, then apply stable instance deltas and retire obsolete handles only after the next state is ready.
- Roll back staged resources/instances and reverse attempted stable-instance updates when prepare/create/update fails. A rollback failure marks the realizer faulted rather than pretending the previous adapter state is safe.
- Treat post-commit remove/release failures as retryable retired cleanup. `flushRetired()` retries pending cleanup while preserving the already-committed graph boundary.
- Add deterministic realization snapshots, busy-state protection, cache/graph consistency validation, full-disposal realization, and structured `RESOURCE_REALIZATION_*` errors.
- Preserve S9 content-addressed resource sharing and S10 semantic-instance identity; no renderer integration, world-schema changes, Sekai64, Player, VRM, animation, GLB, or WebGPU/WebGL changes are introduced in S11.

# 0.10.0-rc.3-dev.10

Renderer-neutral incremental resource planning S10.

- Add deterministic `diffResourceGraphs()` and `planResourceGraphTransition()` APIs under `@blcklab/anyo/resources`.
- Reuse unchanged geometry/material/asset/instance resources without churn and compile only newly introduced non-instance resources in dependencies-first order.
- Keep content-addressed geometry/material/asset ids immutable across transitions and reject identity/key corruption in manually-constructed graphs.
- Add stable field-level instance deltas for source, materials, transform, transported frame, metadata, and composite updates.
- Detach removed instances before releasing obsolete resources, with non-instance release ordered dependents-first.
- Support deterministic initial-mount and full-disposal plans through null graph boundaries.
- Preserve S5 path-array and S6 shared-array resource reuse so placement edits do not force source-geometry recompilation.
- Keep transition planning side-effect free and renderer-neutral; no Sekai64/GPU allocation or execution is introduced in S10.

# 0.10.0-rc.3-dev.9

Renderer-neutral resource/composition DAG S9.

- Add the opt-in `@blcklab/anyo/resources` subpath with deterministic `GeometryResource`, `MaterialResource`, `AssetResource`, and semantic `InstanceResource` contracts.
- Content-address geometry/material/asset resources while keeping instance identity separate from instance content so identical placements are never accidentally merged.
- Model nested transform/mirror/CSG geometry as explicit geometry-resource dependencies and expose deterministic graph snapshots/topological ordering.
- Add reverse dependency queries and `invalidationSet()` planning for targeted future recompilation without performing renderer/GPU work in S9.
- Add resource helpers for S6 linear arrays, S5 path arrays (including transported orientation frames), and S7 architecture assemblies with shared geometry.
- Normalize material defaults before identity, keep material-to-asset dependencies explicit, and preserve assets as renderer-neutral authored definitions.
- Add cycle/reference/type/resource-count safety validation with structured `RESOURCE_*` errors.
- Keep world schema/runtime compilation, renderer allocation, Sekai64, Player, VRM, animation, camera, GLB, and WebGPU/WebGL behavior unchanged.

# 0.10.0-rc.3-dev.8

Safe renderer-neutral CSG S8 for the procedural construction subsystem.

- Add composable built-in `union`, `subtract`, and `intersect` geometry expressions with nested child normalization before deterministic hashing/caching.
- Require closed, outward-wound 2-manifold operands; reject planes/open meshes, zero-volume/non-manifold inputs, numerical instability, and empty results with structured `CSG_*` errors and repair suggestions.
- Add bounded BSP Boolean work with an independent `maxBooleanDepth` guard, derived polygon/work budgets, and bounded BSP tree depth.
- Interpolate positions/normals/UVs/tangents/colors across split edges and conform T-junction boundaries before deterministic convex-polygon triangulation so final output validates as a watertight 2-manifold triangle mesh.
- Preserve the S3 surface pipeline after CSG; top-level normal/UV/tangent policies can regenerate production-ready attributes after the Boolean.
- Emit renderer-neutral semantic result groups (`left:<region>`, `right:<region>`, and subtraction `cut:<region>`) while keeping material resources outside geometry ownership.
- Keep S7 architecture opening decomposition unchanged; ordinary walls/doors/windows do not become dependent on CSG. No Sekai64, Player, VRM, animation, camera, GLB, world-schema, or WebGPU/WebGL behavior changes.

# 0.10.0-rc.3-dev.7

Semantic architecture S7 for the renderer-neutral procedural construction subsystem.

- Add `lowerArchitecture()` as a scoped renderer-neutral construction IR that lowers semantic architecture into reusable geometry parts, instance groups, and anchors.
- Add wall semantics with horizontal from/to spans, height/thickness, deterministic door/window opening decomposition, semantic opening anchors, and no CSG dependency.
- Add floor, ceiling, panel, rectangular/round column, horizontal beam, stairs with shared tread/riser placements and optional landing, railing with sweep rails/path-array posts, trim sweeps, and gable/shed roofs.
- Add first-class negative-space `doorOpening` / `windowOpening` normalization without fabricating standalone meshes.
- Keep architecture definitions outside the built-in geometry-kind registry: S7 semantics lower into S2-S6 `box`/`roundedBox`/`cylinder`/`sweep`/transform and placement resources rather than custom vertex generation.
- Add semantic anchors and structured architecture validation/safety errors while preserving material, renderer, entity/world transform, and runtime ownership boundaries.
- Do not modify existing Anyo world schema, Sekai64, Player, VRM, animation, camera, GLB, or WebGPU/WebGL behavior. CSG remains a later milestone.

# 0.10.0-rc.3-dev.6

Stable geometry modifiers S6 for the renderer-neutral procedural geometry subsystem.

- Add composable built-in `transform` geometry expressions with geometry-local position, XYZ Euler rotation, and non-zero scale.
- Preserve correct normals, tangent handedness, semantic groups, and CCW front-face winding under non-uniform and negative scales.
- Add composable built-in `mirror` geometry with x/y/z planes, finite plane offsets, and optional source retention for symmetry.
- Add renderer-neutral `layoutGeometryArray()` placement resources for deterministic linear repetition without baking duplicate mesh data.
- Enforce `maxModifierDepth` for recursive geometry expressions and `maxGeneratedInstances` for array placements with structured recovery errors.
- Preserve S1-S5 geometry/cache/surface contracts and keep bend/twist/taper, architecture semantics, CSG, Sekai64, Player, VRM, animation, camera, and world-schema changes out of S6.

# 0.10.0-rc.3-dev.5

Curves, stable sweep frames, sweep geometry, and path-array placement S5 for the renderer-neutral procedural geometry subsystem.

- Add renderer-neutral line, polyline, quadratic Bezier, cubic Bezier, and Catmull-Rom curve definitions with deterministic bounded sampling.
- Add rotation-minimizing/parallel-transport-style curve frames with stable vertical-path fallback and closed-loop seam correction to avoid random profile twisting.
- Add built-in `sweep` geometry for open/closed paths, profile holes, optional end caps, generated perimeter/path UVs, semantic regions, and S3 normal/UV/tangent policy reuse.
- Resolve nested curve quality/default segment counts before sweep hashing so equivalent authored definitions share geometry cache identity.
- Add renderer-neutral `layoutPathArray()` placements with optional transported orientation frames and `maxGeneratedInstances` safety limits; repeated source geometry is intentionally not merged or duplicated in S5.
- Keep CSG, modifiers, architecture semantics, Construction IR, world-schema changes, Sekai64, Player, VRM, animation, and camera behavior out of S5.

# 0.10.0-rc.3-dev.4

Profiles and extrusion S4 for the renderer-neutral procedural geometry subsystem.

- Add canonical reusable 2D profile normalization with CCW outer contours, CW holes, duplicate/collinear cleanup, deterministic hole ordering, and structured validation errors.
- Add deterministic hole-aware profile triangulation without a new runtime geometry dependency.
- Add built-in `extrude` geometry with front/back caps, outer and hole side walls, generated UVs, exact bounds, and semantic regions.
- Add bounded multi-segment extrusion bevels with collapse/self-intersection rejection instead of emitting invalid meshes.
- Reuse the S3 normal/UV/tangent surface pipeline; generated extrusion UVs support real-world `metersPerTile`.
- Keep profile holes as the S4 opening mechanism; no general CSG, curves/sweep, Construction IR, world-schema, Sekai64, Player, VRM, animation, or camera changes.

# 0.10.0-rc.3-dev.3

Surface-quality S3 for the renderer-neutral procedural geometry subsystem.

- Add reusable flat/smooth normal generation with configurable crease angles.
- Add generated, planar, box, cylindrical, and spherical UV policies plus real-world `metersPerTile` density, scale, rotation, and offset.
- Add deterministic xyzw tangent generation for normal-map-ready geometry.
- Add semantic geometry groups for primitive faces/surfaces/caps without coupling geometry to material resources.
- Include surface policy in normalized geometry identity/cache keys while keeping entity transforms and material assignment outside geometry identity.
- Preserve S1/S2 contracts and existing world/runtime behavior; no Sekai64, Player, VRM, animation, or world-schema change.

# 0.10.0-rc.3-dev.2

Add S2 precision procedural primitives to `@blcklab/anyo/geometry`: box, roundedBox, plane, sphere, cylinder, cone, capsule, disc, torus, and polygon. Built-ins now resolve deterministic quality presets before hashing, enforce bounded parameter validation, preserve the S1 coordinate/winding/cache contracts, and produce renderer-neutral indexed meshes with practical normals/UVs. No Sekai64, Player, world-schema, or existing entity primitive behavior changes in this revision.

# 0.10.0-rc.3-dev.1

Start the precision procedural-geometry milestone with a renderer-neutral S1 foundation. Add stable coordinate conventions, JSON-safe definition normalization, deterministic hashing, safety limits, mesh validation, bounds, reusable caching, a pluggable compiler registry, and the `@blcklab/anyo/geometry` subpath. No renderer, Player, world-schema, or existing primitive semantics change in this revision.

# Changelog

## 0.11.0-rc.11

- World 0.9 Step 11: make `compositions` + `composition` the canonical new-authoring primitive while preserving legacy `prefabs` + `use` compatibility.
- Add a minimal deterministic composition parameter interface: typed `parameters` map names to RFC 6901 template paths and instance `arguments` reuse the existing template-override machinery without expressions or scripting.
- Support inherited parameters plus `string`, `number`, `boolean`, `vec2`, `vec3`, `material`, and `asset` values; preserve explicit override/instance-field precedence.
- Preserve Object 0.1/import/bundle behavior, including namespace rewriting for imported resource-typed parameter defaults and arguments.
- Add schema/runtime/declaration/regression coverage while keeping World 0.8 and legacy prefab runtime behavior unchanged.

## 0.11.0-rc.7

- World 0.9 Step 7: add deterministic modular-to-standalone bundling with `bundleResolvedWorldDocument()` and `bundleWorldDocument()`.
- Bundled output removes external Anyo JSON `imports`, preserves namespace-qualified reusable resources/compositions and provenance, and canonicalizes object-key ordering for reproducible serialization.
- Add round-trip tests proving modular and bundled worlds normalize/compile equivalently and that bundled worlds load without any external Anyo JSON document dependency.

## 0.10.0-rc.2-dev.2

- Restore the rc.1 Sekai64 CameraAdapter setRotation compatibility contract (`rotation.set(..., XYZ)`) while retaining rc.2 primitives and renderer improvements. Player already uses Sekai64 native `setViewAngles()` for authoritative first/third-person view updates, so the adapter fallback must remain backward-compatible.

## Local World Loader integration (2026-09-15)

- Fix Sekai64 camera adapter yaw/pitch application by using native `setViewAngles()` YXZ semantics.
- Convert Anyo environment sun position to Sekai64 directional-light ray direction so authored sun angle actually controls shadows.

## 0.9.1-rc.15

- Make `cloneWorldDocument()` resilient to framework reactive proxies by falling back to a plain JSON-contract clone when `structuredClone()` rejects a Proxy.
- Prevent portal entry and source-document capture failures when a `World` instance is observed through Vue or another reactive framework.
- Add a regression test covering browser-compatible Proxy clone behavior.

## 0.9.1-rc.14

- Fixed live DOM Web Surface ownership so the renderer snapshot/plane is hidden only while the live surface is visible, eliminating duplicate striped rendering and mirrored fallback text.
- Restores the renderer fallback automatically for XR, hidden/off-screen surfaces, failed presentation, disposal, and ordinary runtime handoff.
- Preserves optional presenter handoff through `shouldPresent` without forcing the fallback visible over a texture-backed owner.
- Normalized projected DOM orientation into a readable half-turn range so wall-mounted interfaces do not rotate text by 180 degrees when the projected basis reverses.
- Added regression coverage for fallback suppression, XR restoration, disposal restoration, and readable orientation.

## 0.9.1-rc.13

- Added a renderer-neutral visual contract with fixed sRGB and linear texture-channel semantics.
- Added normalized material defaults for PBR, emissive intensity, normal scale, occlusion strength, transparency, and shadow participation.
- Added normalized world environment controls for hemisphere lighting, color management, exposure, shadows, and image quality.
- Expanded portable point-light controls with range, decay, and shadow intent.
- Added diagnostics for destructive light values, transparent opaque-shadow requests, missing environment assets, and unsupported renderer features.
- Hardened the Sekai64 adapter so world visual settings and material channels reach both WebGL2 and WebGPU consistently while runtime overrides remain possible.
- Added visual-contract and adapter parity regression coverage without expanding the building language.

## 0.9.1-rc.12

- Integrated the Sekai64 S1–S7 visual pipeline configuration through the optional renderer adapter.
- Forwarded independent roughness and metalness textures instead of only caching them.
- Added portable glass material controls: transmission, IOR, thickness, attenuation color, and attenuation distance.
- Window primitives now receive a lightweight transmission default when authors do not explicitly configure glass.
- Renderer capability reporting now advertises independent roughness, metalness, and packed metallic-roughness channels.
- Added opt-in shared beveled geometry for authored box entities while preserving exact building walls and slabs.

## 0.9.1-rc.11

- Added trusted Sekai64 native-node registration with stable Anyo primitive/entity picking identity.
- Optional renderer integrations can now expose native geometry to Editor selection without adding renderer-specific primitives to portable world JSON.
- External nodes remain owned and disposed by their optional package; registration is lifecycle-safe and additive to the concrete Sekai64 adapter only.

## 0.9.1-rc.10

- Added renderer-neutral `anyo.map` and `anyo.mapFeature` contracts for geographic world cells and editable map features.
- Added strict latitude, longitude, cell, footprint, layer, and height validation.
