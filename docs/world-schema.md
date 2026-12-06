# World schema

Set `version` in your world JSON and use the matching schema in your editor. The package's unversioned `@blcklab/anyo/schema` export points to World 0.7.

| Version | Use it for | Schema export |
| --- | --- | --- |
| 0.7 | Existing primitive and building worlds | `@blcklab/anyo/schema/0.7` |
| 0.8 | Reusable procedural geometry and construction | `@blcklab/anyo/schema/0.8` |
| 0.9 | Compositions, object imports, and reusable curves, profiles, and fields | `@blcklab/anyo/schema/0.9` |

For example, a World 0.9 file beside your app's `node_modules` can use:

```json
{
  "$schema": "./node_modules/@blcklab/anyo/schemas/world-0.9.schema.json",
  "version": "0.9"
}
```

You can start with an empty world and add entities or a building as you go. World documents from 0.2 through 0.6 migrate automatically to 0.7. Set 0.8 or 0.9 explicitly when you use features from those versions.

## Top-level fields

Stable fields include:

- `$schema`
- `version`
- `revision`
- `units`
- `metadata`
- `data`
- `environment`
- `rendering`
- `cameras`
- `activeCamera`
- `channels`
- `requires`
- `events`
- `materials`
- `assets`
- `prefabs`
- `building`
- `entities`
- `exploration`
- `visibility`
- `extensions`

World 0.8 additionally accepts reusable top-level `geometries`.

## Procedural authoring in 0.8

Use the `entitiesPlugin()` from `@blcklab/anyo/entities` when loading procedural entities in a headless world. The [Sekai64 quick start](sekai64.md) includes it through the building preset.

Give a reusable shape a name in `geometries`, then use that name in an entity:

```json
{
  "version": "0.8",
  "materials": { "graphite": { "baseColor": "#333333" } },
  "geometries": {
    "desk": {
      "kind": "roundedBox",
      "size": [5.4, 1.05, 1.1],
      "radius": 0.08
    }
  },
  "entities": [
    {
      "id": "reception",
      "type": "geometry",
      "geometry": "desk",
      "material": "graphite"
    }
  ]
}
```

`geometry` may also be an inline GeometryDefinition. `materialBindings` exposes the existing semantic geometry-region system, and `type: "construction"` accepts the existing S7 ArchitectureDefinition. These declarations compile internally to the content-addressed ResourceGraph; they do not introduce renderer-specific object types.

Procedural entities may also opt into the existing Anyo collision system with `collision: true` or the more explicit schema-0.8 `collisionPolicy` field. `geometry` supports transformed `bounds` collision. S7 `construction` supports `semantic`/`parts` collision, which lowers the same solid parts used by construction so wall door/window openings remain traversable. `none` disables procedural collision.

See the [World 0.8 migration guide](migrations/MIGRATION_WORLD_0.8.md) for compatibility details.

## World 0.9 compositions and object imports

Use top-level `compositions` to define groups you want to reuse. Add a `composition` reference to place a group in your scene. Existing worlds can still use `prefabs` and `use`. See the [JSON-first example](https://github.com/blcklab/anyo/tree/master/examples/json-first-architecture) for world and object document authoring.

A composition can expose named, typed parameters. Each parameter points to a field in the template using an RFC 6901 JSON Pointer.

```json
{
  "version": "0.9",
  "materials": {
    "green": { "baseColor": "#3f8f4a" },
    "autumn": { "baseColor": "#c76b2a" }
  },
  "compositions": {
    "tree": {
      "children": [
        { "id": "crown", "type": "sphere", "radius": 1, "material": "green" }
      ],
      "parameters": {
        "radius": { "type": "number", "path": "/children/0/radius", "default": 1 },
        "foliage": { "type": "material", "path": "/children/0/material", "default": "green" }
      }
    }
  },
  "entities": [
    {
      "id": "hero-tree",
      "composition": "tree",
      "arguments": { "radius": 1.35, "foliage": "autumn" }
    }
  ]
}
```

Supported parameter types are `string`, `number`, `boolean`, `vec2`, `vec3`, `material`, and `asset`. Parameters are inherited with composition inheritance. When a value is supplied, deterministic precedence is: authored template value → parameter default → instance `arguments` → advanced JSON-Pointer `overrides` → direct instance fields.

`overrides` remain available as the advanced escape hatch for cases where a composition intentionally does not expose a named public parameter. Parameter defaults and arguments never execute code. Imported Object 0.1 compositions preserve the same contract; material/asset defaults are namespaced during import lowering.

## Deterministic area scatter — World 0.9

World 0.9 ordinary entity instances may use `scatter` to generate deterministic parent-local XZ placement before rendering. Scatter is an authoring/normalization primitive, not a renderer or vegetation subsystem. It expands to ordinary generated entities and therefore works with normal entity types, compositions, and imported native-object aliases.

```json
{
  "id": "meadow-grass",
  "composition": "grass-clump",
  "scatter": {
    "count": 120,
    "seed": 4221,
    "area": { "type": "rectangle", "size": [18, 12] },
    "minDistance": 0.35,
    "variation": {
      "rotation": { "y": [0, 6.283185307179586] },
      "scale": { "uniform": [0.75, 1.25] }
    }
  }
}
```

Supported v1 areas are `rectangle`, `circle`, and simple `polygon` (no holes). The authored entity position is the scatter origin; area X maps to local X and the second area coordinate maps to local Z. Position variation is applied before inside-area and `minDistance` acceptance, so accepted final origins remain inside the declared area. Rotation and scale use the same deterministic range vocabulary as repeat.

`minDistance` is optional and means minimum separation between final generated entity origins in parent-local XZ space. It does not inspect geometry bounds, colliders, terrain, navigation, or environment state. Sampling uses a deterministic bounded spatial-hash rejection pass with `max(256, count * 64)` candidate attempts; impossible density requests fail with `ANYO_SCATTER_DENSITY_UNSATISFIABLE` instead of silently under-filling.

`repeat` and `scatter` are mutually exclusive on one entity. Reusable prefab/composition roots and Object 0.1 roots do not own scatter; scatter the instance instead. Surface-placement entities are intentionally excluded from v1. Scatter disappears during normalization, so renderers and Player-facing compiled worlds receive only ordinary entities/resources. Bundling may preserve the standalone World 0.9 `scatter` declaration while removing external Anyo JSON imports.

## Authoring identity

Entities may contain an optional `authoringId`. It is a stable, renderer-independent identity used by editor sessions and picking bridges. Runtime IDs can change after prefab, repeat, or scatter expansion, while `authoringId` identifies the editable source declaration.

Generated repeat/scatter instances expose compiler provenance but are not directly editable until an authoring tool detaches them into ordinary entities.

## Assets, components, and materials

Typed assets, namespaced components, and texture-backed material contracts remain renderer-neutral. Asset decoding remains the responsibility of a compatible renderer or registered loader.

The JSON Schema validates document shape. Anyo semantic validation then verifies references and registered capabilities. For world 0.8 this includes named geometry references and semantic material-binding references.

## Web Surface target intent

Web Surface definitions may include an optional renderer-neutral `target`:

- `plane`: current transform and size behavior; an optional target size overrides the plane dimensions.
- `wall`: room and wall intent with an optional two-dimensional offset.
- `entity-slot`: a named slot declared by an `anyo.surface-host` component.
- `mesh`: a direct entity, optional mesh name, material-slot index, and UV-set index.

`anyo.surface-host` is a built-in component. Each slot requires a mesh name and non-negative material-slot index; `uvSet` defaults to `0` when resolved.

Local target references `$self`, `$parent`, `$self/...`, and `$parent/...` are normalized after prefab expansion. No DOM node, renderer object, function, texture, mesh handle, or GPU resource is serialized into world JSON.

## Semantic validation modes

Anyo keeps backward-compatible permissive loading while offering stricter validation for deployment and generated worlds:

```ts
const result = inspectWorldDocument(document, {
  mode: 'generator',
  actionRegistry,
  webSurfaceRegistry,
  componentTypeRegistry,
  entityTypeRegistry,
  handledComponents: new Set(['anyo.animation']),
  rendererInfo: renderer.info,
})
```

Modes:

- `permissive`: unresolved optional behavior and unknown stable fields produce warnings where safe.
- `production`: missing required references, registrations, and renderer capabilities are errors.
- `generator`: strictest mode; unknown stable fields are errors unless data is stored in a namespaced extension contract.

Semantic validation covers room, floor, material, asset, geometry, prefab/composition, composition parameter/argument, opening, spawn, binding, action, web-application, custom-component, custom-entity, model-format, and material-texture references. Validation returns structured diagnostic codes and JSON-pointer paths.

A world may opt into the same checks during loading:

```ts
const world = createWorld({
  renderer,
  validation: {
    mode: 'production',
    webSurfaceRegistry,
    componentTypeRegistry,
    entityTypeRegistry,
  },
})
```

Actions registered through `world.registerAction()` are included automatically when the world validates during `load()`.
