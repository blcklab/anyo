# Geometry operators and reusable resources

Build a shape from a [procedural geometry source](geometry.md), then apply an ordered list of operators to get the mesh you need. World 0.9 also lets you reuse curves, profiles, and fields by name.

Use `compileGeometry()` when you only need the mesh. Use `buildGeometry()` or `GeometryCompiler.build()` to get the normalized source, cache key, and mesh.

## Apply operators in order

```json
{
  "kind": "pipeline",
  "source": { "kind": "roundedBox", "size": [1, 3, 1], "radius": 0.08 },
  "modifiers": [
    { "kind": "taper", "axis": "y", "startScale": 1, "endScale": 0.6 },
    { "kind": "twist", "axis": "y", "angle": 0.5 },
    { "kind": "transform", "position": [1, 0, 0] }
  ]
}
```

Each modifier takes the result of the previous step. Keep the operators in the order you want them to run.

The built-in operators are `transform`, `taper`, `twist`, `bend`, `mirror`, `noise`, `array`, `weld`, and `displace`. Anyo validates each output before applying the next operator. Operator order and normalized settings are part of the geometry cache key.

World 0.9 validates pipelines and their operators. World 0.8 accepts pipelines through its extensible geometry definition. Existing nested modifier definitions still work.

### Repeat a shape

The `array` operator is deliberately different from `layoutGeometryArray()` / `ResourceGraphBuilder.addGeometryArray()`. The established resource API creates reusable instance placements and remains the preferred path for large repeated scenes. The pipeline operator bakes copies into a single mesh so later operators can act on the combined topology:

```json
{
  "kind": "pipeline",
  "source": { "kind": "box", "size": [0.2, 1, 0.2] },
  "modifiers": [
    { "kind": "array", "count": 8, "offset": [0.3, 0, 0] },
    { "kind": "bend", "axis": "x", "direction": "y", "angle": 0.8 }
  ]
}
```

Baked arrays obey `maxGeneratedInstances`, `maxGeometryVertices`, and `maxGeometryIndices`. Use resource instances when copies do not need to become one deformable mesh.

### Deterministic noise displacement

The `noise` operator reuses Anyo's existing deterministic fBm displacement. Seed, frequency, strength, octave parameters, and offset normalize before hashing, so identical normalized definitions reproduce identical geometry.

### Conservative weld

`weld` removes safe duplicate vertices within a positional tolerance. Two vertices are eligible only when all present vertex attributes match exactly. This intentionally avoids crossing UV seams, hard-normal boundaries, tangent-handedness splits, or color boundaries. Material groups and triangle order stay unchanged.

```json
{ "kind": "weld", "tolerance": 0.000001 }
```

## Use an indexed mesh

Use a `mesh` source when you already have vertex positions and triangle indices.

```json
{
  "kind": "mesh",
  "positions": [0, 0, 0, 1, 0, 0, 0, 1, 0],
  "indices": [0, 1, 2],
  "attributes": {
    "normals": [0, 0, 1, 0, 0, 1, 0, 0, 1],
    "uvs": [0, 0, 1, 0, 0, 1]
  },
  "groups": [
    { "start": 0, "count": 3, "materialIndex": 0, "name": "surface" }
  ]
}
```

Raw vertex channels are nested under `attributes`. This is deliberate: top-level `normals` is already the stable renderer-neutral normal-generation policy used by every geometry kind. A mesh can therefore omit raw normals/UVs/tangents and explicitly request the existing surface policies instead.

The source is normalized and hashed like every other geometry definition, checked against the existing geometry limits before typed-array allocation, converted to Float32 vertex channels plus Uint16/Uint32 indices, finalized as an ordinary `GeometryMesh`, and can then flow through `pipeline.modifiers`. No renderer branch exists for authored meshes.

The escape hatch is still triangle-list geometry, not an embedded scripting or shader system. SDFs, voxels, remeshing, sculpting, GPU procedural meshing, and object-specific primitives remain outside this step.


## Reuse curves

Define named curves in the World 0.9 `curves` map. Use a name in `sweep.path` or a path-array layout, or define the curve inline.

```json
{
  "curves": {
    "main-spine": {
      "kind": "helix",
      "radius": 1.2,
      "height": 6,
      "turns": 2.25,
      "segments": 72
    }
  },
  "geometries": {
    "cable": {
      "kind": "sweep",
      "profile": { "points": [[-0.04,-0.04],[0.04,-0.04],[0.04,0.04],[-0.04,0.04]] },
      "path": "main-spine"
    }
  }
}
```

### Curve vocabulary

The reusable authoring vocabulary includes the established `line`, `polyline`, `quadraticBezier`, `cubicBezier`, and `catmullRom` kinds plus analytic `arc`, `circle`, and `helix`. The analytic forms deterministically lower to the existing normalized polyline evaluator and frame system; there is no parallel curve engine.

### Identity and runtime boundary

Curve references are resolved and normalized before dependent geometry is hashed. Therefore two names with identical normalized curve content can produce the same dependent geometry key, while changing the curve content changes that key. Curves themselves are not ResourceGraph nodes. ResourceGraph and Sekai64 still see only the ordinary geometry resources produced from them.

Native Object 0.1 imports namespace reusable curves and rewrite local sweep references during instantiation so imported objects do not collide with world-local curve IDs.


## Reuse profiles

Define named profiles in the World 0.9 `profiles` map. Extrusions, sweeps, and lofts can use a name or define the profile inline.

```json
{
  "profiles": {
    "section": { "points": [[-0.5,-0.25],[0.5,-0.25],[0.5,0.25],[-0.5,0.25]] }
  },
  "geometries": {
    "column": { "kind": "extrude", "profile": "section", "depth": 3 },
    "rail": {
      "kind": "sweep",
      "profile": "section",
      "path": { "kind": "line", "points": [[0,0,0],[0,0,5]] }
    }
  }
}
```

### Identity and runtime boundary

Profile references resolve to normalized contour content before geometry hashing. Resource IDs therefore remain authoring conveniences rather than identity inputs. Two profile IDs with equivalent normalized points/holes can deduplicate dependent geometry; changing resource content changes dependent geometry identity.

Profiles themselves are not ResourceGraph or renderer resources. Sekai64 continues to receive only finalized `GeometryMesh` data. Native Object 0.1 imports namespace profiles and rewrite each profile reference. World 0.8 remains unchanged.

Construction trim remains inline-profile-only in Step 6 because the architecture lowering boundary does not carry reusable-profile context. Step 7 owns Scalar fields; it must build on the rc.30 canonical geometry/resource contracts rather than expanding Step 6 into field/displacement semantics.
## Scalar fields

A scalar field returns a number for a point in local 3D space. Operators such as `displace` can sample that value to vary a mesh.

```json
{
  "fields": {
    "shape": {
      "kind": "multiply",
      "fields": [
        { "kind": "noise", "seed": 42, "frequency": 1.5, "octaves": 3 },
        { "kind": "radial", "center": [0, 0, 0], "radius": 4 }
      ]
    }
  },
  "geometries": {
    "organic-form": {
      "kind": "pipeline",
      "source": { "kind": "sphere", "radius": 1 },
      "modifiers": [
        { "kind": "displace", "field": "shape", "strength": 0.25, "direction": "normal" }
      ]
    }
  }
}
```

### Field vocabulary

The built-in vocabulary is intentionally compact: `constant`, `gradient`, `distance`, `radial`, deterministic `noise`, the binary/n-ary composition operators `add`, `multiply`, `min`, and `max`, plus unary `invert` and `clamp`. Noise reuses Anyo's established deterministic 3D fBm sampler rather than introducing another procedural-noise implementation.

### Displacement integration

`displace` is a normal source-free geometry operator. It evaluates a normalized field at each source vertex and applies the result times `strength` along the vertex normal or the local X/Y/Z axis. Normal-directed displacement generates source normals when needed, and changed geometry regenerates normals/tangents through the existing mesh policies. The result remains a normal finalized `GeometryMesh`.

### Identity and runtime boundary

Named and nested field references resolve to canonical field content before dependent geometry is hashed. Equivalent inline and named fields can therefore produce the same geometry identity; changing field content changes that identity. Cycles and excessive definition depth/node counts fail before mesh execution.

Fields themselves are authoring resources, not ResourceGraph nodes. Sekai64 has no field concept. Native Object 0.1 imports namespace field IDs and rewrite both nested field references and `displace.field` use-sites. World 0.8 remains unchanged.


## Geometry extension providers

Register a provider in your app to use custom geometry kinds. A provider owns one lowercase namespace and registers one or more local names. Write the full kind as `namespace:name`.

```json
{
  "kind": "blcklab.architecture:spiral-stair",
  "params": { "radius": 2, "height": 4, "steps": 24 }
}
```

World JSON never loads packages, evaluates expressions, or executes source. The host must register the provider before compiling/loading dependent geometry. Provider-specific authoring data lives under `params`; the extension root remains strict and may also use the ordinary quality/normal/UV/tangent/vertex-color policies.

### Provider lifecycle

`GeometryExtensionRegistry` owns namespace registration, resolution, diagnostics, and explicit unregister. `GeometryCompiler` accepts a registry or provider iterable and exposes `registerExtension()` / `unregisterExtension()` for trusted host code. Existing low-level custom geometry-kind registration remains available for non-namespaced compatibility, but namespaced kinds must go through the provider contract.

### Renderer boundary

Providers compile through the normal `GeometryBuildContext` and return the ordinary renderer-neutral mesh draft. If a ResourceGraph expression contains an extension kind anywhere in its source/operator tree, Anyo bakes the completed expression to the built-in `mesh` authoring contract before the graph reaches renderer realization. Therefore renderers do not need provider packages, namespace dispatch, or semantic knowledge. The same registered compiler is used for procedural collision bounds.

### Identity boundary

Provider namespace/version/kind provenance participates in canonical compiler/cache identity while renderer-facing extension geometry remains baked to ordinary `mesh`.

See [Geometry extension authoring](GEOMETRY-EXTENSION-AUTHORING.md) for a provider example.

## Build identity and caching

`hashGeometryDefinition()` remains `g1` and answers whether two canonical geometry definitions contain the same normalized source content. `GeometryCompiler.keyFor()` returns a `g2` build key derived from an inspectable `GeometryBuildIdentity`.

The build identity contains:

- `abi: "anyo.geometry/1"`;
- the fully normalized geometry source, including ordered operators and their normalized parameters;
- canonical reusable curve/profile/field content because those references resolve during normalization;
- sorted extension provenance grouped by provider namespace, provider version (or explicit `null`), and referenced full kind names.

`GeometryBuildResult.identity` and `GeometryCompiler.identityFor()` expose this data for diagnostics. The compiler uses the `g2` key directly in `GeometryCache`, so a cache shared across compilers cannot accidentally reuse geometry built by a different provider version. ResourceGraph geometry ids also use `g2`; extension expressions are still baked to built-in mesh definitions before renderer realization, so provenance affects lifecycle invalidation without leaking executable extension semantics into Sekai64.

Safety limits are deliberately excluded from build identity because they validate whether a build is allowed rather than changing successful mesh semantics. When Anyo intentionally changes the meaning/output of unchanged canonical geometry, the geometry ABI must be bumped. Extension authors must similarly change provider `version` whenever provider code changes geometry semantics.


## Mesh validation

Mesh validation distinguishes **fatal structural errors** from **non-fatal quality diagnostics**. Out-of-range indices, non-finite data, malformed attribute widths, invalid groups, and safety-limit violations still fail immediately. Degenerate triangles, shared-edge winding conflicts, suspicious normal/tangent vectors, overlapping groups, and stale supplied bounds warn by default so unusual but intentional geometry is not rejected unnecessarily.

`GeometryMeshValidationOptions` lets strict hosts promote those diagnostic classes to errors, cap diagnostic accumulation, and cap the memory-heavier winding scan. Canonical bounds are recomputed from final vertex positions; stale provided bounds are repaired by default or rejected in strict mode. `GeometryCompiler` can forward diagnostics through `onDiagnostic`, and structured issue context identifies the canonical geometry kind/key plus operator kind/index when known.

Two additional safety limits protect generated and raw meshes: `maxGeometryGroups` and `maxGeometryAttributeValues`. Raw `mesh` authoring enforces them before typed-array allocation; generated/custom geometry is checked again at finalization. These validation/safety policies do **not** participate in `g2` geometry identity.


## See it in a world

The [geometry showcase](https://github.com/blcklab/anyo/tree/master/examples/universal-geometry-showcase) combines sweeps, lofts, extrusions, booleans, mesh sources, and operators in a single World 0.9 file. See the [geometry compatibility policy](GEOMETRY-LONG-TERM-FREEZE.md) for the supported core kinds and extension path.
