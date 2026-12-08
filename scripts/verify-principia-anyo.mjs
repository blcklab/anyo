import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const packageRoot = resolve(process.argv[2] || 'node_modules/@blcklab/anyo');
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const metadata = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
assert.equal(metadata.name, '@blcklab/anyo');
assert.equal(metadata.version, '0.11.0-rc.38');
const core = await import(pathToFileURL(resolve(packageRoot, 'dist/esm/index.js')));
const geometry = await import(pathToFileURL(resolve(packageRoot, 'dist/esm/geometry/index.js')));
const exampleRoot = resolve(projectRoot, '.principia/playground/anyo/examples');

for (const name of await readdir(exampleRoot)) {
  const source = await readFile(resolve(exampleRoot, name, 'main.js'), 'utf8');
  const example = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  assert.equal(typeof example.run, 'function');
  if (example.initialWorld) {
    const result = core.inspectWorldDocument(example.initialWorld);
    assert.equal(result.valid, true, JSON.stringify(result.errors));
    const world = core.createWorld({ plugins: [core.entitiesPlugin()] });
    try {
      await world.load(structuredClone(example.initialWorld));
      await world.whenReady();
      assert.ok(world.compiled.primitives.length > 0);
      const original = world.getSourceDocument().entities.find(item => item.id === 'sculpture').position;
      await world.updateEntity('sculpture', { position: [0, 2, 0] });
      assert.equal(await world.undo(), true);
      assert.deepEqual(world.getSourceDocument().entities.find(item => item.id === 'sculpture').position, original);
      assert.equal(await world.redo(), true);
    } finally {
      await world.disposeAsync();
    }
  }
  if (example.presets) {
    for (const [label, definition] of Object.entries(example.presets)) {
      const result = geometry.buildGeometry(definition, { limits: { maxGeometryVertices: 30000, maxGeometryIndices: 90000 } });
      assert.ok(result.mesh.positions.length > 0, label);
      assert.ok(result.mesh.indices.length > 0, label);
      assert.ok(result.mesh.indices.length % 3 === 0, label);
      assert.ok(result.mesh.indices.length <= 90000, label);
      console.log(`Verified ${name}: ${label}`);
    }
  }
  if (example.validWorld) {
    assert.equal(core.inspectWorldDocument(example.validWorld).valid, true);
    assert.equal(core.inspectWorldDocument({ ...example.validWorld, version: '99.0' }).valid, false);
  }
  console.log(`Verified ${name}`);
}
console.log('Anyo package preflight passed. Browser rendering remains a separate check.');
