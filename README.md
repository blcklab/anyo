<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/blcklab/anyo@master/docs/logo.png" alt="Anyo logo" width="110" />
</p>

# Anyo

<p align="left">
  <a href="https://www.npmjs.com/package/@blcklab/anyo"><img src="https://img.shields.io/npm/v/@blcklab/anyo/next?style=flat-square&amp;logo=npm&amp;logoColor=white" alt="npm next version" /></a>
  <a href="https://www.npmjs.com/package/@blcklab/anyo"><img src="https://img.shields.io/npm/dm/@blcklab/anyo?style=flat-square&amp;logo=npm&amp;logoColor=white" alt="Monthly npm downloads" /></a>
  <a href="https://github.com/blcklab/anyo/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/blcklab/anyo/ci.yml?branch=master&amp;style=flat-square&amp;logo=githubactions&amp;logoColor=white" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/blcklab/anyo?style=flat-square&amp;logo=opensourceinitiative&amp;logoColor=white" alt="MIT license" /></a>
</p>

Anyo is a JavaScript runtime for 3D worlds on the web. Describe your scene in JSON, then load it in a browser with a renderer or run it headlessly in Node.js.

Use it to build explorable spaces, generate geometry, or add interactions to a scene. The same world document can drive a browser preview and a headless validation or editing workflow.

## Install

```sh
npm install @blcklab/anyo@next
```

The `next` tag includes World 0.9 support. For browser rendering with the Sekai64 adapter, also install `@blcklab/sekai64@next`.

## Load your first world

Run this as an ES module. It loads a World 0.9 document with one box, without opening a browser.

```js
import { createWorld } from '@blcklab/anyo'
import { entitiesPlugin } from '@blcklab/anyo/entities'

const world = createWorld({ plugins: [entitiesPlugin()] })

try {
  await world.load({
    version: '0.9',
    entities: [
      { id: 'box', type: 'box', position: [0, 0.5, 0], size: [1, 1, 1] },
    ],
  })
  await world.whenReady()
  console.log('World is ready')
} finally {
  await world.disposeAsync()
}
```

To draw the scene in a browser, follow the [Sekai64 setup guide](docs/sekai64.md).

## Keep going

- Write and validate JSON with the [world schema](docs/world-schema.md).
- Generate meshes with [procedural geometry](docs/geometry.md).
- Browse complete worlds and browser demos in the [examples](https://github.com/blcklab/anyo/tree/master/examples).
- Find the other guides in the [documentation index](docs/README.md).

[Changelog](CHANGELOG.md) | [Security](SECURITY.md) | [MIT license](LICENSE)
