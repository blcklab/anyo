import test from 'node:test'
import assert from 'node:assert/strict'
import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Engine,
  ImageMesh,
  InstancedMesh,
  Mesh,
  Node,
  PointLight,
  SpotLight,
  ParticleEmitter,
  PointField,
  OrthographicCamera,
  PerspectiveCamera,
  StandardMaterial,
  TextMesh,
} from '@blcklab/sekai64'
import { createRendererFeatures } from '@blcklab/sekai64/renderer'
import { Sekai64Renderer } from '../dist/esm/renderer-sekai64/index.js'

class Fake2DContext {
  font = ''
  fillStyle = ''
  textBaseline = ''
  textAlign = ''
  measureText(text) { return { width: Math.max(1, String(text).length * 12) } }
  scale() {}
  clearRect() {}
  fillRect() {}
  fillText() {}
}
class FakeOffscreenCanvas {
  constructor(width, height) { this.width = width; this.height = height; this.context = new Fake2DContext() }
  getContext(type) { return type === '2d' ? this.context : null }
}
globalThis.OffscreenCanvas ??= FakeOffscreenCanvas
globalThis.createImageBitmap ??= async () => ({ width: 2, height: 2, close() {} })

function canvas() {
  return {
    width: 800,
    height: 600,
    clientWidth: 800,
    clientHeight: 600,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
  }
}

class FakeGpuRenderer {
  width = 1
  height = 1
  pixelRatio = 1
  disposed = false
  stats = { drawCalls: 0, triangles: 0, visibleObjects: 0, culledObjects: 0, pipelineChanges: 0, geometryMemory: 0, textureMemory: 0 }
  constructor(backend = 'webgpu', overrides = {}) {
    this.backend = backend
    this.capabilities = {
      backend,
      maxTextureSize: 8192,
      maxPointLights: 8,
      computeShaders: backend === 'webgpu',
      timestampQueries: false,
      instancing: true,
      offscreenCanvas: true,
      features: createRendererFeatures({
        text: true, images: true, models: true,
        ambientLights: true, directionalLights: true, pointLights: true, spotLights: true,
        picking: true, trianglePicking: true, instancedPicking: true,
        shadows: false, xr: false,
        ...overrides,
      }),
    }
  }
  async initialize() {}
  resize(width, height, pixelRatio) { this.width = width; this.height = height; this.pixelRatio = pixelRatio }
  setClearColor(value) { this.clearColor = value }
  setColorManagement(value) { this.colorManagement = value }
  setEnvironmentLighting(value) { this.environmentLighting = value }
  setShadowOptions(value) { this.shadowOptions = value }
  setImageQuality(value) { this.imageQuality = value }
  setEnvironmentMap(value) { this.environmentMap = value }
  render(scene) {
    let draws = 0
    let visible = 0
    scene.traverse((node) => {
      if (!node.worldVisible) return
      if (node instanceof Mesh) { draws += 1; visible += node instanceof InstancedMesh ? node.drawCount : 1 }
    })
    this.stats.drawCalls = draws
    this.stats.visibleObjects = visible
    this.stats.geometryMemory = draws * 256
    this.stats.textureMemory = 128
  }
  dispose() { this.disposed = true }
}

function engineFactory(backend = 'webgpu', overrides = {}, record = []) {
  return async (options) => {
    const nativeRenderer = new FakeGpuRenderer(backend, overrides)
    const engine = new Engine(nativeRenderer, options.canvas, { development: false })
    engine.initialize(options)
    await engine.installModules(options.modules ?? [])
    record.push({ engine, nativeRenderer, options })
    return engine
  }
}

function primitive(id, kind, overrides = {}) {
  return {
    id, kind,
    transform: { position: [0, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] },
    visible: true,
    roomId: 'room',
    size: kind === 'plane' || kind === 'text' || kind === 'image' ? [2, 1, 0.02] : [1, 1, 1],
    static: false,
    ...overrides,
  }
}

function compiled(primitives, rooms = [{ id: 'chunk:room', roomId: 'room', floorId: 'ground', bounds: { min: [-10, 0, -10], max: [10, 4, 10] }, primitiveIds: primitives.map((p) => p.id), colliderIds: [], portalIds: [], visible: true }]) {
  const materials = [
    { id: 'white', definition: { color: '#ffffff', roughness: 0.8 } },
    { id: 'red', definition: { color: '#ff0000', roughness: 0.5 } },
  ]
  return {
    version: 1, units: 'meters', primitives, materials, colliders: [], portals: [], rooms, triggers: [],
    roomById: new Map(rooms.map((room) => [room.roomId, room])),
    primitiveById: new Map(primitives.map((item) => [item.id, item])),
    colliderById: new Map(),
    materialById: new Map(materials.map((item) => [item.id, item])),
  }
}

function document(materials = { white: { color: '#ffffff', roughness: 0.8 }, red: { color: '#ff0000', roughness: 0.5 } }) {
  return {
    version: '0.4', units: 'meters', materials, assets: {}, entities: [],
    environment: { background: '#111111', ambientLight: { intensity: 0.4 }, sun: { intensity: 1 } },
    building: { defaults: { roomHeight: 3.2, wallThickness: 0.14, floorThickness: 0.16, ceilingThickness: 0.12 }, floors: [] },
  }
}

const imageSource = 'data:image/png;base64,AA=='
const gltfSource = `data:model/gltf+json,${encodeURIComponent(JSON.stringify({ asset: { version: '2.0' }, scenes: [{ nodes: [] }], scene: 0 }))}`


test('Sekai64 switches perspective and orthographic projection without losing the camera pose', () => {
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  renderer.resize(1600, 800)
  renderer.camera.setPosition([12, 80, -7])
  renderer.camera.setRotation(.25, -Math.PI / 2 + .001)
  assert.equal(renderer.camera.nativeCamera.rotation.order, 'XYZ')
  const before = renderer.camera.getPosition()

  renderer.camera.setProjection({ type: 'orthographic', verticalSize: 120, near: .05, far: 4_000 })
  assert.ok(renderer.camera.nativeCamera instanceof OrthographicCamera)
  assert.equal(renderer.camera.getProjection().type, 'orthographic')
  assert.equal(renderer.camera.getProjection().verticalSize, 120)
  assert.deepEqual(renderer.camera.getPosition(), before)
  assert.equal(renderer.camera.nativeCamera.top, 60)
  assert.equal(renderer.camera.nativeCamera.right, 120)

  renderer.camera.setProjection({ type: 'perspective', fieldOfView: 65, near: .05, far: 2_000 })
  assert.ok(renderer.camera.nativeCamera instanceof PerspectiveCamera)
  assert.equal(renderer.camera.getProjection().type, 'perspective')
  assert.equal(renderer.camera.getProjection().fieldOfView, 65)
  assert.deepEqual(renderer.camera.getPosition(), before)
  renderer.dispose()
})

test('Sekai64 forwards trusted renderer modules into engine creation', async () => {
  const records = []
  const module = {
    id: 'test.renderer-module',
    setup() { return { capabilities: { installed: true } } },
  }
  const renderer = new Sekai64Renderer({
    canvas: canvas(),
    modules: [module],
    engineFactory: engineFactory('webgpu', {}, records),
  })

  await renderer.initialize()

  assert.equal(records[0].options.modules[0], module)
  assert.equal(records[0].engine.modules.has('test.renderer-module'), true)
  renderer.dispose()
})



test('Step 12 keeps an enabled procedural sky visible when stars are absent, disabled, or zero-density', async () => {
  for (const stars of [undefined, { enabled: false, density: 0.75 }, { enabled: true, density: 0 }]) {
    const records = []
    const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu', {}, records) })
    const world = document()
    world.environment.sky = {
      enabled: true,
      width: 64,
      height: 32,
      zenithColor: '#102030',
      horizonColor: '#405060',
      sunIntensity: 0.6,
      cloudCoverage: 0.25,
      cloudDensity: 0.4,
      seed: 12,
      ...(stars === undefined ? {} : { stars }),
    }
    await renderer.mount(compiled([]), world)
    await renderer.whenIdle()
    assert.equal(records.length, 1)
    assert.equal(records[0].nativeRenderer.environmentMap?.background, true)
    assert.equal(records[0].nativeRenderer.environmentMap?.width, 64)
    assert.equal(records[0].nativeRenderer.environmentMap?.height, 32)
    renderer.dispose()
  }
})

test('Sekai64 maps all required primitive and light types', async () => {
  const items = [
    primitive('box', 'box', { material: 'white' }),
    primitive('plane', 'plane', { transform: { position: [3, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] } }),
    primitive('cylinder', 'cylinder', { transform: { position: [-3, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] }, radius: 0.5, height: 1 }),
    primitive('disc', 'disc', { transform: { position: [-1, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] }, radius: 0.75, height: 0.06 }),
    primitive('cone', 'cone', { transform: { position: [1, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] }, radius: 0.75, height: 1.5 }),
    primitive('sphere', 'sphere', { transform: { position: [0, 1.5, -5], rotation: [0, 0, 0], scale: [1, 1, 1] }, radius: 0.75 }),
    primitive('text', 'text', { text: 'Anyo + Sekai64' }),
    primitive('image', 'image', { src: imageSource }),
    primitive('model', 'model', { src: gltfSource }),
    primitive('ambient', 'light', { lightType: 'ambient' }),
    primitive('directional', 'light', { lightType: 'directional' }),
    primitive('point', 'light', { lightType: 'point' }),
    primitive('spot', 'light', { lightType: 'spot', direction: [0, -1, 0], range: 14, innerCone: 0.3, outerCone: 0.65 }),
  ]
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled(items), document())
  await renderer.whenIdle()
  const nodes = renderer.nodes
  assert.ok(nodes.get('box') instanceof Mesh)
  assert.ok(nodes.get('plane') instanceof Mesh)
  assert.ok(nodes.get('cylinder') instanceof Mesh)
  assert.ok(nodes.get('disc') instanceof Mesh)
  assert.ok(nodes.get('cone') instanceof Mesh)
  assert.ok(nodes.get('sphere') instanceof Mesh)
  assert.ok(nodes.get('text') instanceof TextMesh)
  assert.ok(nodes.get('image') instanceof ImageMesh)
  assert.equal(nodes.get('model')?.id, 'model')
  assert.ok(nodes.get('ambient') instanceof AmbientLight)
  assert.ok(nodes.get('directional') instanceof DirectionalLight)
  assert.ok(nodes.get('point') instanceof PointLight)
  assert.ok(nodes.get('spot') instanceof SpotLight)
  assert.deepEqual(nodes.get('spot').direction.toArray(), [0, -1, 0])
  assert.equal(nodes.get('spot').range, 14)
  assert.equal(nodes.get('spot').innerCone, 0.3)
  assert.equal(nodes.get('spot').outerCone, 0.65)
  assert.equal(renderer.roomGroups.has('room'), true)
  renderer.dispose()
})

test('Sekai64 applies transform, visibility, material, text, image, room, and removal updates', async () => {
  const items = [
    primitive('box', 'box', { material: 'white' }),
    primitive('text', 'text', { text: 'Before', transform: { position: [0, 2, -5], rotation: [0, 0, 0], scale: [1, 1, 1] } }),
    primitive('image', 'image', { src: imageSource, transform: { position: [0, -2, -5], rotation: [0, 0, 0], scale: [1, 1, 1] } }),
  ]
  const world = compiled(items)
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgl2') })
  await renderer.mount(world, document())
  await renderer.whenIdle()
  const box = { ...items[0], transform: { position: [2, 1, -4], rotation: [0, 0.5, 0], scale: [2, 1, 1] }, material: 'red' }
  const text = { ...items[1], text: 'After' }
  const image = { ...items[2], src: 'data:image/png;base64,AQ==' }
  await renderer.applyChanges([
    { type: 'primitive-transform', primitiveId: 'box', primitive: box },
    { type: 'primitive-material', primitiveId: 'box', primitive: box },
    { type: 'primitive-visibility', primitiveId: 'box', visible: false, primitive: { ...box, visible: false } },
    { type: 'primitive-content', primitiveId: 'text', primitive: text },
    { type: 'primitive-content', primitiveId: 'image', primitive: image },
    { type: 'room-visibility', roomId: 'room', visible: false },
  ], compiled([box, text, image]), document())
  await renderer.whenIdle()
  assert.equal(renderer.nodes.get('box').position.x, 2)
  assert.equal(renderer.nodes.get('box').visible, false)
  assert.equal(renderer.nodes.get('text').text, 'After')
  assert.equal(String(renderer.nodes.get('image').texture.source), image.src)
  assert.equal(renderer.roomGroups.get('room').visible, false)
  await renderer.removePrimitive('text')
  assert.equal(renderer.nodes.has('text'), false)
  renderer.dispose()
})

test('Sekai64 uses precise picking and preserves instanced primitive identity', async () => {
  const boxes = [
    primitive('product:0', 'box', { interactive: true, interaction: { action: 'open' }, static: true, batchKey: 'products:white:box', geometryKey: 'unit-box' }),
    primitive('product:1', 'box', { interactive: true, interaction: { action: 'open' }, static: true, batchKey: 'products:white:box', geometryKey: 'unit-box', transform: { position: [3, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] } }),
  ]
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled(boxes), document())
  renderer.camera.setPosition([0, 0, 0])
  renderer.camera.setRotation(0, 0)
  const hit = renderer.pick(400, 300)
  assert.equal(hit?.primitiveId, 'product:0')
  assert.equal(hit?.instanceId, 0)
  const rayHit = renderer.pickRay([0, 0, 0], [0, 0, -1], { precision: 'triangles', far: 10 })
  assert.equal(rayHit?.primitiveId, 'product:0')
  assert.equal(rayHit?.instanceId, 0)
  assert.ok(rayHit?.distance > 0)
  assert.equal(rayHit?.point.length, 3)
  assert.equal(renderer.nodes.get('product:0') instanceof InstancedMesh, true)
  renderer.dispose()
})

test('Sekai64 native access registers external nodes with stable Anyo picking identity', async () => {
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled([]), document())
  renderer.camera.setPosition([0, 0, 0])
  renderer.camera.setRotation(0, 0)

  const access = renderer.getNativeAccess()
  assert.ok(access)
  const mesh = new Mesh({
    id: 'map-building-mesh',
    geometry: new BoxGeometry({ width: 2, height: 2, depth: 2 }),
    material: new StandardMaterial({ baseColor: '#667788' }),
    ownsResources: true,
  })
  mesh.setTransform({ position: [0, 0, -5] })
  access.scene.add(mesh)
  const unregister = access.registerExternalNode({
    primitiveId: 'map:osm-way-100',
    entityId: 'osm-way-100',
    node: mesh,
    interactive: true,
  })

  const hit = renderer.pick(400, 300)
  assert.equal(hit?.primitiveId, 'map:osm-way-100')
  assert.equal(hit?.entityId, 'osm-way-100')

  unregister()
  assert.equal(renderer.pick(400, 300), null)
  mesh.dispose()
  renderer.dispose()
})

test('Sekai64 shares geometry, batches 1,000 primitives, and disposes ownership safely', async () => {
  const rooms = Array.from({ length: 20 }, (_, index) => ({
    id: `chunk:room-${index}`, roomId: `room-${index}`, floorId: 'ground',
    bounds: { min: [-50, 0, -50], max: [50, 4, 50] }, primitiveIds: [], colliderIds: [], portalIds: [], visible: true,
  }))
  const materials = Object.fromEntries(Array.from({ length: 10 }, (_, index) => [`m${index}`, { color: `#${index}${index}${index}${index}${index}${index}` }]))
  const boxes = Array.from({ length: 1000 }, (_, index) => {
    const roomId = `room-${index % 20}`
    const material = `m${index % 10}`
    return primitive(`wall:${index}`, 'box', {
      roomId, material, static: true, geometryKey: 'unit-box', batchKey: `${roomId}:${material}:box`,
      transform: { position: [(index % 50) - 25, 1.5, -Math.floor(index / 50)], rotation: [0, 0, 0], scale: [1, 1, 1] },
    })
  })
  for (const box of boxes) rooms.find((room) => room.roomId === box.roomId).primitiveIds.push(box.id)
  const records = []
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu', {}, records) })
  await renderer.mount(compiled(boxes, rooms), document(materials))
  const sharedBox = renderer.unitBox
  renderer.render()
  const metrics = renderer.getMetrics()
  assert.equal(metrics.mountedPrimitives, 1000)
  assert.equal(metrics.sharedGeometryCount, 5)
  assert.ok(metrics.instancedBatchCount <= 20)
  assert.ok(metrics.drawCalls <= 20)
  assert.equal(sharedBox.disposed, false)
  await renderer.removePrimitive('wall:0')
  assert.equal(sharedBox.disposed, false)
  await renderer.disposeAsync()
  assert.equal(sharedBox.disposed, true)
  assert.equal(records[0].engine.disposed, true)
})

test('Sekai64 reports actual WebGPU and WebGL2 fallback capabilities', async () => {
  const webgpu = new Sekai64Renderer({ canvas: canvas(), backend: 'auto', engineFactory: engineFactory('webgpu') })
  await webgpu.initialize()
  assert.equal(webgpu.info.capabilities.backend, 'webgpu')
  webgpu.dispose()
  const fallback = new Sekai64Renderer({ canvas: canvas(), backend: 'auto', engineFactory: engineFactory('webgl2') })
  await fallback.initialize()
  assert.equal(fallback.info.capabilities.backend, 'webgl2')
  fallback.dispose()
})

test('Sekai64 aborts stale async image loads when primitives are removed', async () => {
  const originalBitmap = globalThis.createImageBitmap
  let resolveBitmap
  globalThis.createImageBitmap = () => new Promise((resolve) => { resolveBitmap = resolve })
  const item = primitive('slow-image', 'image', { src: imageSource })
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled([item]), document())
  await renderer.removePrimitive('slow-image')
  resolveBitmap?.({ width: 2, height: 2, close() {} })
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(renderer.nodes.has('slow-image'), false)
  assert.equal(renderer.getMetrics().pendingAssets, 0)
  globalThis.createImageBitmap = originalBitmap
  renderer.dispose()
})


test('Sekai64 exposes registered model formats and loads VRM through an external loader', async () => {
  let disposed = false
  let request
  const renderer = new Sekai64Renderer({
    canvas: canvas(),
    engineFactory: engineFactory('webgpu'),
    assetLoaders: [{
      type: 'model',
      formats: ['vrm'],
      async load(value) {
        request = value
        return new Node({ id: value.id ?? 'vrm-model' })
      },
      dispose() { disposed = true },
    }],
  })

  await renderer.initialize()
  assert.deepEqual(renderer.info.capabilities.assetFormats.model, ['glb', 'gltf', 'vrm'])

  const avatar = primitive('avatar', 'model', {
    src: 'https://assets.example.com/avatar.vrm',
    assetId: 'avatar-asset',
    assetType: 'model',
    assetFormat: 'vrm',
  })
  const worldDocument = document()
  worldDocument.assets['avatar-asset'] = {
    type: 'model',
    format: 'vrm',
    src: avatar.src,
    options: { humanoid: true },
  }

  await renderer.mount(compiled([avatar]), worldDocument)
  await renderer.whenIdle()
  assert.equal(renderer.nodes.get('avatar')?.id, 'avatar')
  assert.equal(request.type, 'model')
  assert.equal(request.format, 'vrm')
  assert.equal(request.src, avatar.src)
  assert.deepEqual(request.options, { humanoid: true })
  renderer.dispose()
  assert.equal(disposed, true)
})

test('Sekai64 loads all packed PBR texture channels from Anyo material asset references', async () => {
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  const item = primitive('textured-box', 'box', { material: 'textured' })
  const worldDocument = document({
    textured: {
      baseColor: '#ffffff',
      baseColorTexture: 'albedo',
      metallicRoughnessTexture: 'metallic-roughness',
      normalTexture: 'normal',
      emissiveTexture: 'emissive',
      occlusionTexture: 'occlusion',
      roughness: 0.6,
      alphaMode: 'opaque',
      doubleSided: true,
    },
  })
  worldDocument.assets = {
    albedo: { type: 'texture', format: 'png', src: imageSource },
    'metallic-roughness': { type: 'texture', format: 'png', src: 'data:image/png;base64,AQ==' },
    normal: { type: 'texture', format: 'png', src: 'data:image/png;base64,Ag==' },
    emissive: { type: 'texture', format: 'png', src: 'data:image/png;base64,Aw==' },
    occlusion: { type: 'texture', format: 'png', src: 'data:image/png;base64,BA==' },
  }

  await renderer.mount(compiled([item]), worldDocument)
  await renderer.whenIdle()
  const mesh = renderer.nodes.get('textured-box')
  assert.ok(mesh instanceof Mesh)
  assert.ok(mesh.material.baseColorTexture)
  assert.ok(mesh.material.metallicRoughnessTexture)
  assert.ok(mesh.material.normalTexture)
  assert.ok(mesh.material.emissiveTexture)
  assert.ok(mesh.material.occlusionTexture)
  assert.equal(mesh.material.side, 'double')
  for (const channel of ['baseColor', 'metallicRoughness', 'normal', 'emissive', 'occlusion']) {
    assert.equal(renderer.info.capabilities.materialTextureChannels.includes(channel), true)
  }

  const material = mesh.material
  renderer.dispose()
  assert.equal(material.disposed, true)
  assert.equal(material.baseColorTexture.disposed, true)
  assert.equal(material.metallicRoughnessTexture.disposed, true)
  assert.equal(material.normalTexture.disposed, true)
  assert.equal(material.emissiveTexture.disposed, true)
  assert.equal(material.occlusionTexture.disposed, true)
})

test('Sekai64 applies identical normalized text styling during creation and updates', async () => {
  const initial = primitive('styled-text', 'text', {
    text: 'First\nline',
    size: [5, 1, 0.02],
    style: { resolution: 512, fontSize: 0.22, padding: 0.08, align: 'start', background: '#00000000' },
  })
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled([initial]), document())
  const node = renderer.nodes.get('styled-text')
  assert.ok(node instanceof TextMesh)
  assert.equal(node.textOptions.fontSize, 113)
  assert.equal(node.textOptions.padding, 41)
  assert.equal(node.textOptions.width, 2560)
  assert.equal(node.textOptions.height, 512)
  assert.equal(node.textOptions.align, 'left')
  const oldTexture = node.texture

  const updated = {
    ...initial,
    text: 'Updated\ntext',
    style: { ...initial.style, align: 'end' },
  }
  await renderer.updatePrimitive(updated)
  assert.equal(node.text, 'Updated\ntext')
  assert.equal(node.textOptions.fontSize, 113)
  assert.equal(node.textOptions.padding, 41)
  assert.equal(node.textOptions.align, 'right')
  assert.equal(oldTexture.disposed, true)
  renderer.dispose()
})


test('Sekai64 receives the complete normalized Anyo visual contract', async () => {
  const records = []
  const renderer = new Sekai64Renderer({
    canvas: canvas(),
    engineFactory: engineFactory('webgl2', { shadows: true }, records),
  })
  const box = primitive('visual-box', 'box', {
    material: 'advanced',
    castShadow: false,
    receiveShadow: true,
  })
  const point = primitive('visual-light', 'light', {
    lightType: 'point',
    intensity: 3.5,
    range: 7,
    decay: 2.5,
  })
  const sun = primitive('visual-sun', 'light', {
    lightType: 'directional',
    intensity: 0.8,
    castShadow: true,
  })
  const world = compiled([box, point, sun])
  const advanced = {
    color: '#445566',
    roughness: 0.42,
    metalness: 0.36,
    normalScale: 0.7,
    occlusionStrength: 0.65,
    emissive: '#123456',
    emissiveIntensity: 1.4,
    transmission: 0.25,
    ior: 1.4,
    thickness: 0.03,
    castShadow: false,
    receiveShadow: true,
  }
  world.materials = [{ id: 'advanced', definition: advanced }]
  world.materialById = new Map([['advanced', world.materials[0]]])
  const worldDocument = document({ advanced })
  worldDocument.version = '0.6'
  worldDocument.environment = {
    background: '#090d14',
    ambientLight: { color: '#d8e5ff', intensity: 0.3 },
    lighting: {
      enabled: true,
      skyColor: '#7187a5',
      groundColor: '#111722',
      diffuseIntensity: 0.32,
      specularIntensity: 0.42,
    },
    colorManagement: { toneMapping: 'aces', exposure: 1.1, outputColorSpace: 'srgb' },
    shadows: { enabled: true, mapSize: 2048, bias: 0.0008, normalBias: 0.018, softness: 1, cameraPadding: 2.5 },
    imageQuality: { dithering: true, maxAnisotropy: 8 },
    sun: {
      color: '#e7f0ff', intensity: 0.82, position: [10, 16, 7], castShadow: true,
      shadow: { enabled: true, mapSize: 2048, bias: 0.0008, normalBias: 0.018, softness: 1, cameraPadding: 2.5 },
    },
  }

  await renderer.mount(world, worldDocument)
  await renderer.whenIdle()

  const native = records[0].nativeRenderer
  assert.deepEqual(native.colorManagement, { toneMapping: 'aces', exposure: 1.1, outputColorSpace: 'srgb' })
  assert.equal(native.environmentLighting.enabled, true)
  assert.equal(native.environmentLighting.intensity, 0.32)
  assert.equal(native.environmentLighting.specularIntensity, 0.42)
  assert.equal(native.shadowOptions.mapSize, 2048)
  assert.equal(native.shadowOptions.normalBias, 0.018)
  assert.deepEqual(native.imageQuality, { dithering: true, maxAnisotropy: 8, renderScale: 1, msaaSamples: 4, mipmaps: true, antialiasing: 'fxaa', sharpen: 0.08, surfaceDetail: 'balanced' })

  const mesh = renderer.nodes.get('visual-box')
  assert.ok(mesh instanceof Mesh)
  assert.equal(mesh.material.normalScale, 0.7)
  assert.equal(mesh.material.occlusionStrength, 0.65)
  assert.equal(mesh.material.emissiveIntensity, 1.4)
  assert.equal(mesh.material.transmission, 0.25)
  assert.equal(mesh.material.ior, 1.4)
  assert.equal(mesh.material.thickness, 0.03)
  assert.equal(mesh.castShadow, false)
  assert.equal(mesh.receiveShadow, true)

  const light = renderer.nodes.get('visual-light')
  assert.ok(light instanceof PointLight)
  assert.equal(light.range, 7)
  assert.equal(light.decay, 2.5)
  const directional = renderer.nodes.get('visual-sun')
  assert.ok(directional instanceof DirectionalLight)
  assert.equal(directional.castShadow, true)

  const environmentSun = renderer.getNativeAccess().scene.children.find((node) => node.id === 'anyo-environment-sun')
  assert.ok(environmentSun instanceof DirectionalLight)
  const expectedLength = Math.hypot(10, 16, 7)
  assert.ok(Math.abs(environmentSun.direction.x - (-10 / expectedLength)) < 1e-6)
  assert.ok(Math.abs(environmentSun.direction.y - (-16 / expectedLength)) < 1e-6)
  assert.ok(Math.abs(environmentSun.direction.z - (-7 / expectedLength)) < 1e-6)
  renderer.dispose()
})

test('anime-rpg keeps environments PBR while routing characters to MToon and effects to toon', async () => {
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  const environment = primitive('environment-mesh', 'box')
  const character = primitive('character-mesh', 'box', { tags: ['entity', 'avatar'] })
  const effect = primitive('effect-mesh', 'box', { tags: ['entity', 'vfx'] })
  const worldDocument = document()
  worldDocument.version = '0.6'
  worldDocument.environment.visualStyle = { profile: 'anime-rpg' }

  await renderer.mount(compiled([environment, character, effect]), worldDocument)
  assert.equal(renderer.nodes.get('environment-mesh').material.shadingModel, 'pbr')
  assert.equal(renderer.nodes.get('character-mesh').material.shadingModel, 'mtoon')
  assert.equal(renderer.nodes.get('effect-mesh').material.shadingModel, 'toon')
  renderer.dispose()
})


test('environment sun uses a finite downward fallback for zero or overflowing vectors', async () => {
  for (const position of [[0, 0, 0], [1e308, 1e308, 1e308]]) {
    const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgl2', { shadows: true }) })
    const worldDocument = document()
    worldDocument.environment.sun = { position, intensity: 1, castShadow: true }
    await renderer.mount(compiled([]), worldDocument)
    const sun = renderer.getNativeAccess().scene.children.find(node => node.id === 'anyo-environment-sun')
    assert.ok(sun instanceof DirectionalLight)
    assert.deepEqual([sun.direction.x, sun.direction.y, sun.direction.z], [0, -1, 0])
    renderer.dispose()
  }
})


test('rc17 realizes one generic anyo.pointField as one native directional PointField in WebGL2 and WebGPU', async () => {
  for (const backend of ['webgl2', 'webgpu']) {
    const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(backend) })
    const world = compiled([])
    const entity = {
      id: 'catalog-stars', authoringId: 'catalog-stars', type: 'group', childIds: [],
      transform: { position: [5, 2, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
      localTransform: { position: [5, 2, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
      components: [{
        type: 'anyo.pointField', enabled: true, sourcePath: '/entities/0/components/0',
        data: {
          space: 'directional',
          points: [
            { position: [0, 3, 4], color: '#ffffff', size: 0.8, intensity: 0.6 },
            { position: [1, 0, 0], color: '#808080', size: 1.4, intensity: 1.8 },
          ],
        },
      }],
      sourcePath: '/entities/0', authoring: { id: 'catalog-stars', sourcePath: '/entities/0', editable: true },
      primitiveIds: [], resourceInstanceIds: [], resourceInstanceTransforms: {}, enabled: true,
      renderMask: 1, pickingMask: 1, editorMask: 1,
    }
    world.entities = [entity]
    world.entityById = new Map([[entity.id, entity]])
    world.entityByAuthoringId = new Map([[entity.authoringId, entity]])

    await renderer.mount(world, document())
    let field
    renderer.getNativeAccess().scene.traverse((node) => { if (node instanceof PointField) field = node })
    assert.ok(field instanceof PointField)
    assert.equal(field.space, 'directional')
    assert.equal(field.count, 2)
    assert.deepEqual(Array.from(field.sizes), [0.800000011920929, 1.399999976158142])
    assert.deepEqual(Array.from(field.intensities), [0.6000000238418579, 1.7999999523162842])
    assert.deepEqual(Array.from(field.positions.slice(0, 3)), [0, 0.6000000238418579, 0.800000011920929])
    assert.equal(field.position.x, 5)
    assert.equal(field.position.y, 2)
    assert.equal(field.position.z, -8)

    const fieldIdentity = field
    const beforeVersion = field.pointVersion
    renderer.applyRuntimePointFields([{
      entityId: 'catalog-stars', authoringId: 'catalog-stars', componentSourcePath: '/entities/0/components/0', space: 'directional',
      points: [
        { position: [0, 0, 2], color: '#ffffff', size: 1.1, intensity: 2.2 },
        { position: [-2, 0, 0], color: '#dce8ff', size: 0.6, intensity: 0.4 },
      ],
    }])
    assert.strictEqual(field, fieldIdentity, 'runtime updates must preserve the native PointField node')
    assert.equal(field.pointVersion, beforeVersion + 1)
    assert.equal(field.count, 2)
    assert.deepEqual(Array.from(field.positions.slice(0, 3)), [0, 0, 1])
    assert.deepEqual(Array.from(field.positions.slice(3, 6)), [-1, 0, 0])

    renderer.applyRuntimePointFields([{
      entityId: 'catalog-stars', authoringId: 'catalog-stars', componentSourcePath: '/entities/0/components/0', space: 'directional',
      points: [{ position: [0, 5, 0], color: '#ffffff', size: 0.9, intensity: 1 }],
    }])
    assert.strictEqual(field, fieldIdentity)
    assert.equal(field.count, 1)
    assert.deepEqual(Array.from(field.positions), [0, 1, 0])
    renderer.dispose()
  }
})

test('Step 4 realizes the same generic anyo.vfx component as one batched ParticleEmitter in WebGL2 and WebGPU', async () => {
  for (const backend of ['webgl2', 'webgpu']) {
    const renderer = new Sekai64Renderer({
      canvas: canvas(),
      particleQuality: 'ultra',
      engineFactory: engineFactory(backend),
    })
    const world = compiled([])
    const entity = {
      id: 'weather-layer',
      authoringId: 'weather-layer',
      type: 'group',
      childIds: [],
      transform: { position: [1, 2, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
      localTransform: { position: [1, 2, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
      components: [{
        type: 'anyo.vfx',
        enabled: true,
        sourcePath: '/entities/0/components/0',
        data: {
          effect: 'sprite-particles',
          seed: 8127,
          maxParticles: 64,
          emission: { rate: 20, burst: 6 },
          lifetime: { min: 2, max: 4 },
          spawnShape: { type: 'box', size: [5, 1, 5] },
          velocity: { min: [-0.2, 0.3, -0.2], max: [0.2, 1, 0.2] },
          acceleration: [0, 0, 0],
          gravity: [0, -0.1, 0],
          drag: 0.05,
          size: { start: 0.02, end: 0.08 },
          color: '#efe4cf',
          opacity: { min: 0.25, max: 0.8 },
          rotation: { min: -0.4, max: 0.4 },
          overLife: { size: { start: 0.02, end: 0.08 }, opacity: { start: 0.8, end: 0 }, color: { start: '#ffffff', end: '#ff8844' }, rotation: { start: 0, end: 1.2 } },
          importance: 0.7,
          space: 'world',
          texture: imageSource,
          autoplay: true,
          playOnStart: true,
          loop: true,
        },
      }],
      roomId: 'room',
      sourcePath: '/entities/0',
      authoring: { id: 'weather-layer', sourcePath: '/entities/0', editable: true },
      primitiveIds: [],
      resourceInstanceIds: [],
      resourceInstanceTransforms: {},
      enabled: true,
      renderMask: 1,
      pickingMask: 1,
      editorMask: 1,
    }
    world.entities = [entity]
    world.entityById = new Map([[entity.id, entity]])
    world.entityByAuthoringId = new Map([[entity.authoringId, entity]])

    await renderer.mount(world, document())
    renderer.render()
    const native = renderer.getNativeAccess()
    let emitter
    native.scene.traverse((node) => { if (node instanceof ParticleEmitter) emitter = node })
    assert.ok(emitter instanceof ParticleEmitter)
    assert.equal(emitter.seed, 8127)
    assert.equal(emitter.count, 64)
    assert.equal(emitter.activeParticles, 6)
    assert.equal(emitter.drawCount, 6)
    assert.equal(emitter.space, 'world')
    assert.deepEqual(emitter.sizeOverLife, { start: 0.02, end: 0.08 })
    assert.deepEqual(emitter.opacityOverLife, { start: 0.8, end: 0 })
    assert.deepEqual(emitter.rotationOverLife, { start: 0, end: 1.2 })
    assert.deepEqual(emitter.colorOverLife, { start: [1, 1, 1], end: [1, 0.5333333333333333, 0.26666666666666666] })
    assert.equal(emitter.material.baseColorTexture?.source, imageSource, 'legacy texture URL should remain usable as the particle sprite')
    assert.equal(emitter.children.length, 0, 'particles must not create one scene Node per particle')
    renderer.dispose()
  }
})

test('Sekai64 spot lights stay active while unsupported spot shadow/decay requests emit diagnostics', async () => {
  const spot = primitive('spot-diagnostic', 'light', {
    lightType: 'spot',
    direction: [0, -1, 0],
    range: 10,
    decay: 3,
    innerCone: 0.2,
    outerCone: 0.5,
    castShadow: true,
  })
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory('webgpu') })
  await renderer.mount(compiled([spot]), document())
  const node = renderer.nodes.get('spot-diagnostic')
  assert.ok(node instanceof SpotLight)
  const codes = new Set(renderer.getDiagnostics().map((entry) => entry.code))
  assert.equal(codes.has('ANYO_SEKAI64_SPOT_SHADOW_UNSUPPORTED'), true)
  assert.equal(codes.has('ANYO_SEKAI64_SPOT_DECAY_UNSUPPORTED'), true)
  renderer.dispose()
})

// M4.2: exercise the actual World -> ResourceGraph -> Sekai64 adapter, using
// controlled asset completion rather than a real GPU or network.
const { createWorld } = await import('../dist/esm/core/index.js')
const { entitiesPlugin } = await import('../dist/esm/entities/index.js')
function m42Fixture() {
  return { version: '0.9', assets: { model: { type: 'model', format: 'glb', src: 'https://example.test/model.glb' } }, entities: [
    { id: 'decoration', type: 'model', asset: 'model', loading: 'lazy', collision: false, position: [2, 1, 3] },
    { id: 'critical', type: 'model', asset: 'model', collision: false },
    { id: 'solid', type: 'model', asset: 'model', loading: 'lazy', collision: true },
    { id: 'floor', type: 'box', size: [10, 1, 10], collision: true },
  ] }
}
function m42World(progressiveAssets, deferredLoad) {
  const requests = []
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(), progressiveAssets, assetConcurrency: 1 })
  // Replace only the built-in loader's IO in this test; use real ResourceGraph and renderer code.
  renderer.assetLoaders.resolve('model', 'glb').load = async request => {
    requests.push(request)
    if (request.id === 'decoration:content') return deferredLoad(request)
    return new Node({ id: request.id })
  }
  const world = createWorld({ renderer, plugins: [entitiesPlugin()], autoResize: false })
  return { world, renderer, requests }
}
function m42Deferred() {
  let resolve, reject
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}
test('M4.2 retains ResourceGraph ownership and colliders while marked decoration finishes in background', async () => {
  const gate = m42Deferred()
  const { world, renderer, requests } = m42World(true, () => gate.promise)
  try {
    await world.load(m42Fixture())
    await world.whenCriticalAssetsReady()
    const scene = renderer.getNativeAccess().scene
    const placeholder = scene.require('decoration')
    assert.deepEqual(placeholder.position.toArray(), [2, 1, 3])
    assert.equal(placeholder.children.length, 0)
    assert.ok(scene.require('critical'))
    assert.ok(scene.require('solid'))
    assert.ok(world.compiled.colliders.some(collider => collider.entityId === 'solid'))
    assert.ok(world.compiled.colliders.some(collider => collider.entityId === 'floor'))
    assert.equal(requests.at(-1).id, 'decoration:content')
    assert.equal(world.getAssetProgress().loading, 1)
    let idle = false
    const wait = world.whenIdle().then(() => { idle = true })
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(idle, false)
    const child = new Node({ id: 'decoration:content' })
    gate.resolve(child)
    await wait
    assert.equal(placeholder.children[0], child)
    assert.equal(scene.require('decoration'), placeholder)
    assert.equal(world.getAssetProgress().ratio, 1)
  } finally { await world.disposeAsync() }
})

test('M4.2 default path remains eager and ignores lazy decoration metadata', async () => {
  const { world, renderer, requests } = m42World(false, () => { throw Error('unexpected deferral') })
  try {
    await world.load(m42Fixture())
    await world.whenCriticalAssetsReady()
    assert.ok(renderer.getNativeAccess().scene.require('decoration'))
    assert.ok(requests.some(request => request.id === 'decoration'))
    assert.ok(!requests.some(request => request.id.endsWith(':content')))
  } finally { await world.disposeAsync() }
})

test('M4.2 cancels deferred requests on replacement and disposes late nodes', async () => {
  const gate = m42Deferred()
  const { world, renderer, requests } = m42World(true, () => gate.promise)
  try {
    await world.load(m42Fixture())
    await world.whenCriticalAssetsReady()
    const request = requests.find(request => request.id === 'decoration:content')
    assert.ok(request)
    await world.load({ version: '0.9', entities: [{ id: 'replacement', type: 'box' }] })
    assert.equal(request.signal.aborted, true)
    const late = new Node({ id: 'decoration:content' })
    gate.resolve(late)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(late.disposed, true)
    assert.ok(!renderer.getNativeAccess().scene.children.some(node => node.id === 'decoration'))
  } finally { await world.disposeAsync() }
})

test('M4.2 optional asset errors are reported and full idle still settles', async () => {
  const gate = m42Deferred()
  const { world, renderer } = m42World(true, () => gate.promise)
  try {
    await world.load(m42Fixture())
    await world.whenCriticalAssetsReady()
    gate.reject(Error('decoration unavailable'))
    await world.whenIdle()
    assert.equal(world.getAssetProgress().failed, 1)
    assert.ok(renderer.getDiagnostics().some(diagnostic => diagnostic.code === 'ANYO_SEKAI64_ASSET_LOAD_FAILED'))
  } finally { await world.disposeAsync() }
})

test('M4.2 bounds background asset loads to two and queues remaining decorative models', async () => {
  const gates = []
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(), progressiveAssets: true, assetConcurrency: 6 })
  renderer.assetLoaders.resolve('model', 'glb').load = async request => {
    const gate = m42Deferred()
    gates.push({ gate, request })
    return gate.promise
  }
  const world = createWorld({ renderer, plugins: [entitiesPlugin()], autoResize: false })
  try {
    const fixture = m42Fixture()
    fixture.entities = Array.from({ length: 5 }, (_, index) => ({ id: `decor-${index}`, type: 'model', asset: 'model', loading: 'lazy', collision: false }))
    await world.load(fixture)
    await world.whenCriticalAssetsReady()
    assert.equal(gates.length, 2)
    assert.equal(world.getAssetProgress().queued, 3)
    for (let index = 0; index < 5; index++) {
      const { gate, request } = gates[index]
      gate.resolve(new Node({ id: request.id }))
      await new Promise(resolve => setImmediate(resolve))
      assert.ok(world.getAssetProgress().loading <= 2)
    }
    await world.whenIdle()
    assert.equal(world.getAssetProgress().loaded, 5)
  } finally { await world.disposeAsync() }
})

// M4.3: author-selected decorative visibility gates preserve the actual resource node.
test('M4.3 near-first queue uses authored spawn and retains all deferred loads', async () => {
  const requests = []
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(), progressiveAssets: true, distanceActivation: true, assetConcurrency: 1 })
  renderer.assetLoaders.resolve('model', 'glb').load = async request => { requests.push(request.id); return new Node({ id: request.id }) }
  const world = createWorld({ renderer, plugins: [entitiesPlugin()], autoResize: false })
  try {
    const fixture = m42Fixture()
    fixture.exploration = { spawn: { position: [20, 0, 0] } }
    fixture.entities = [100, 21, 40].map((x,i) => ({id:`prop-${i}`,type:'model',asset:'model',loading:'lazy',collision:false,position:[x,0,0]}))
    await world.load(fixture); await world.whenIdle()
    assert.deepEqual(requests, ['prop-1:content','prop-2:content','prop-0:content'])
    assert.equal(world.getAssetProgress().loaded,3)
  } finally { await world.disposeAsync() }
})

test('M4.3 bounds-aware distance gate hides and restores only opted-in geometry with hysteresis', async () => {
  const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(), progressiveAssets: true, distanceActivation: true })
  renderer.assetLoaders.resolve('model','glb').load = async request => {
    const node = new Node({id:request.id});
    const mesh = new Mesh({id:request.id+':mesh',geometry:new BoxGeometry({width:2,height:2,depth:2}),material:new StandardMaterial(),ownsResources:true})
    mesh.position.set(20,0,0); node.add(mesh); return node
  }
  const world = createWorld({renderer,plugins:[entitiesPlugin()],autoResize:false})
  try {
    const fixture=m42Fixture(); fixture.data={decorationDistance:{decoration:20,solid:20,critical:20}}
    await world.load(fixture); await world.whenIdle()
    const scene=renderer.getNativeAccess().scene, decoration=scene.require('decoration')
    const gate=scene.require('decoration:distance-gate'); const content=scene.require('decoration:content')
    assert.equal(content.parent,gate); assert.equal(gate.parent,decoration)
    assert.equal(renderer.getDecorationStats().tracked,1)
    const move=(x)=>{renderer.camera.setPosition([x,1,3]);renderer.lastDistanceCheck=-Infinity;renderer.render()}
    move(22); assert.equal(gate.visible,true)
    move(60); assert.equal(gate.visible,false); assert.equal(content.visible,true); assert.equal(decoration.visible,true)
    move(45); assert.equal(gate.visible,false)
    move(40); assert.equal(gate.visible,true)
    assert.equal(renderer.getDecorationStats().hidden,0)
    assert.equal(world.compiled.colliders.length>0,true)
    await world.load({version:'0.9',entities:[{id:'replacement',type:'box'}]})
    assert.equal(renderer.getDecorationStats().tracked,0); assert.equal(gate.disposed,true)
  } finally { await world.disposeAsync() }
})

test('M4.3 defaults off; invalid authored distances fail open', async () => {
  for (const [enabled,distance] of [[false,20],[true,0],[true,'20']]) {
    const renderer = new Sekai64Renderer({ canvas: canvas(), engineFactory: engineFactory(), progressiveAssets: true, distanceActivation:enabled })
    renderer.assetLoaders.resolve('model','glb').load=async request=>new Mesh({id:request.id,geometry:new BoxGeometry(),material:new StandardMaterial(),ownsResources:true})
    const world=createWorld({renderer,plugins:[entitiesPlugin()],autoResize:false})
    try {
      const fixture=m42Fixture(); fixture.data={decorationDistance:{decoration:distance}}; await world.load(fixture);await world.whenIdle()
      assert.equal(renderer.getDecorationStats().tracked,0)
      assert.equal(renderer.getNativeAccess().scene.require('decoration:content').parent.id,'decoration')
    } finally {await world.disposeAsync()}
  }
})

test('M4.5 authored and runtime skies upload pre-mapped high-precision pixels on both adapters', async () => {
  for (const backend of ['webgl2','webgpu']) {
    const records=[]
    const renderer=new Sekai64Renderer({canvas:canvas(),engineFactory:engineFactory(backend,{},records)})
    const world=document()
    world.environment.sky={enabled:true,width:32,height:64,zenithColor:'#080808',horizonColor:'#242424',groundColor:'#080808',sunIntensity:0,cloudCoverage:0,haze:0}
    await renderer.mount(compiled([]),world)
    const native=records[0].nativeRenderer
    const first=native.environmentMap
    assert.ok(first.pixels instanceof Float32Array)
    assert.equal(first.format,'rgba16f-linear');assert.equal(first.backgroundToneMapped,true)
    const snapshot=first.pixels.slice()
    const state={background:'#080808',sky:{zenithColor:'#101010',horizonColor:'#303030',groundColor:'#080808',sunColor:'#ffffff',sunDirection:[0,1,0],sunIntensity:0,haze:0},ambientLight:{color:'#ffffff',intensity:.2},sun:{color:'#ffffff',intensity:0,position:[0,1,0]}}
    renderer.applyRuntimeEnvironmentState(state)
    const next=native.environmentMap
    assert.notEqual(next,first);assert.ok(next.pixels instanceof Float32Array);assert.equal(next.backgroundToneMapped,true);assert.equal(next.format,'rgba16f-linear');assert.notDeepEqual(next.pixels,snapshot)
    renderer.applyRuntimeEnvironmentState(state);assert.equal(native.environmentMap,next)
    assert.deepEqual(first.pixels,snapshot)
    renderer.resetRuntimeEnvironmentState();assert.deepEqual(native.environmentMap.pixels,snapshot)
    renderer.dispose()
  }
})
