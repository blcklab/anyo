# Sekai64 renderer

Use this adapter to render an Anyo world in a browser. Install the packages:

```sh
npm install @blcklab/anyo@next @blcklab/sekai64@next
```

Anyo 0.11.0-rc.39 requires Sekai64 0.8.0-rc.58 or a compatible newer 0.8 release for high-precision procedural skies.

Add `<canvas id="world"></canvas>` to your page. Serve your world JSON at `/world.json` and run this from your app's JavaScript entry point:

```js
import { createWorld, explorableBuildingPreset } from '@blcklab/anyo'
import { Sekai64Renderer } from '@blcklab/anyo/renderer-sekai64'

const renderer = new Sekai64Renderer({
  canvas: document.querySelector('#world'),
  backend: 'auto',
  antialias: true,
  pixelRatio: Math.min(devicePixelRatio, 2),
})

const world = createWorld({ renderer, plugins: explorableBuildingPreset() })

await world.load('/world.json')
await world.whenReady()
world.start()
```

Call `await world.disposeAsync()` when your app removes the scene.

## Primitive mapping

```text
Anyo box              → Sekai64 Mesh + shared BoxGeometry
Anyo plane            → Sekai64 Mesh + shared PlaneGeometry
Anyo cylinder         → Sekai64 Mesh + shared CylinderGeometry
Anyo text             → Sekai64 TextMesh
Anyo image            → Sekai64 ImageMesh
Anyo model            → Sekai64 glTF node
Anyo ambient light    → Sekai64 AmbientLight
Anyo directional light→ Sekai64 DirectionalLight
Anyo point light      → Sekai64 PointLight
Anyo spot light       → Sekai64 SpotLight
Anyo room             → Sekai64 Node group
```

## Stable mappings

The adapter maintains deterministic primitive-node, room-group, material, and instance mappings. Shared unit geometry is scaled through transforms. Compatible static primitives may be instanced while preserving per-instance primitive identity.

## Picking

Interactive products, models, and panels use triangle precision when available. Instanced hits preserve Sekai64’s `instanceId`, which is mapped back to the original Anyo primitive ID. Non-interactive architecture is excluded from the interactive picking layer.

## Assets

Images use `ImageMesh.setSource()` and models use the glTF loader. Loads are independently cancellable and guarded by a world-generation token so stale completions cannot attach to a replacement world.

## Diagnostics and metrics

Use `getDiagnostics()`, `getMetrics()`, and `whenIdle()`. Reported backend and features come from Sekai64’s actual engine capabilities.


## Render a resource graph

Use `createSekai64RendererResourceAdapter()` to realize a [resource graph](resources.md) on an already-mounted renderer:

```ts
import { createSekai64RendererResourceAdapter } from '@blcklab/anyo/renderer-sekai64'

const resources = createSekai64RendererResourceAdapter(renderer)
await resources.transition(graph)
```

The factory uses `renderer.getNativeAccess()` and registers each realized semantic instance through the existing external-node identity bridge, so trusted resource-graph nodes can participate in Sekai64/Anyo picking identity while the adapter remains responsible for their lifetime. The renderer itself does not own the resource DAG.
