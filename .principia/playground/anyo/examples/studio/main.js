// Anyo World 0.9: a small architectural pavilion with no external assets.
export const initialWorld = {
  "version": "0.9",
  "units": "meters",
  "materials": {
    "stone": {
      "baseColor": "#ccd8d4",
      "roughness": 0.85
    },
    "slate": {
      "baseColor": "#526b77",
      "roughness": 0.72
    },
    "copper": {
      "baseColor": "#caa273",
      "roughness": 0.45
    },
    "water": {
      "baseColor": "#53909b",
      "roughness": 0.3
    }
  },
  "entities": [
    {
      "id": "foundation",
      "type": "box",
      "size": [
        12,
        0.4,
        9
      ],
      "position": [
        0,
        -0.2,
        0
      ],
      "material": "slate"
    },
    {
      "id": "terrace",
      "type": "box",
      "size": [
        9,
        0.28,
        7
      ],
      "position": [
        0,
        0.14,
        0
      ],
      "material": "stone"
    },
    {
      "id": "roof",
      "type": "box",
      "size": [
        8,
        0.32,
        5
      ],
      "position": [
        0,
        3.5,
        -0.5
      ],
      "material": "stone"
    },
    {
      "id": "rear-wall",
      "type": "box",
      "size": [
        8,
        3,
        0.22
      ],
      "position": [
        0,
        1.8,
        -2.8
      ],
      "material": "slate"
    },
    {
      "id": "left-wall",
      "type": "box",
      "size": [
        0.22,
        3,
        4.6
      ],
      "position": [
        -3.9,
        1.8,
        -0.5
      ],
      "material": "stone"
    },
    {
      "id": "reflecting-pool",
      "type": "box",
      "size": [
        2.4,
        0.08,
        4
      ],
      "position": [
        2.4,
        0.32,
        0.65
      ],
      "material": "water"
    },
    {
      "id": "plinth",
      "type": "box",
      "size": [
        1.8,
        0.5,
        1.8
      ],
      "position": [
        -1.4,
        0.53,
        0.45
      ],
      "material": "slate"
    },
    {
      "id": "sculpture",
      "type": "box",
      "size": [
        0.65,
        1.9,
        0.65
      ],
      "position": [
        -1.4,
        1.73,
        0.45
      ],
      "material": "copper"
    },
    {
      "id": "stairs-low",
      "type": "box",
      "size": [
        4,
        0.14,
        0.6
      ],
      "position": [
        0,
        0.07,
        4.05
      ],
      "material": "stone"
    },
    {
      "id": "stairs-high",
      "type": "box",
      "size": [
        4,
        0.24,
        0.6
      ],
      "position": [
        0,
        0.12,
        3.5
      ],
      "material": "stone"
    },
    {
      "id": "column-1",
      "type": "box",
      "size": [
        0.35,
        3,
        0.35
      ],
      "position": [
        -3.7,
        1.8,
        1.6
      ],
      "material": "stone"
    },
    {
      "id": "column-2",
      "type": "box",
      "size": [
        0.35,
        3,
        0.35
      ],
      "position": [
        -1.25,
        1.8,
        1.6
      ],
      "material": "stone"
    },
    {
      "id": "column-3",
      "type": "box",
      "size": [
        0.35,
        3,
        0.35
      ],
      "position": [
        1.25,
        1.8,
        1.6
      ],
      "material": "stone"
    },
    {
      "id": "column-4",
      "type": "box",
      "size": [
        0.35,
        3,
        0.35
      ],
      "position": [
        3.7,
        1.8,
        1.6
      ],
      "material": "stone"
    },
    {
      "id": "column-5",
      "type": "box",
      "size": [
        0.35,
        3,
        0.35
      ],
      "position": [
        3.7,
        1.8,
        -2.5
      ],
      "material": "stone"
    }
  ]
};

// Namespace IDs to avoid native DOM property collisions during sanitization.
function requireElement(id) {
  const element = document.getElementById(`anyo-${id}`);

  if (!element) {
    throw new Error(`Missing Anyo Playground element: #anyo-${id}. Check the HTML source.`);
  }

  return element;
}

export async function run({ module, imports }) {
  const { createWorld, entitiesPlugin, inspectWorldDocument } = module;
  const { compileGeometry } = imports.geometry;
  const canvas = requireElement('viewport');
  const source = requireElement('source');
  const report = requireElement('report');
  const status = requireElement('status');
  const events = new AbortController();
  const world = createWorld({ plugins: [entitiesPlugin()] });
  let objects = [];
  let busy = false;
  let disposed = false;

  function showStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle('error', error);
  }

  function refresh(duration) {
    const compiled = world.compiled;
    // This inspector deliberately supports axis-aligned boxes only.
    // Other kinds are reported, never represented as fabricated geometry.
    const supported = compiled.primitives.filter(item => item.visible
      && item.kind === 'box' && item.size
      && item.transform.rotation.every(value => Math.abs(value) < 1e-6));
    if (supported.length > 300) throw new Error('Preview supports at most 300 boxes.');
    objects = supported.map(item => ({
      mesh: compileGeometry({ kind: 'box', size: [...item.size] }),
      position: item.transform.position,
      scale: item.transform.scale,
      color: compiled.materialById.get(item.material)?.definition.baseColor,
    }));
    drawScene(canvas, objects, readView());
    requireElement('metric-0').textContent = compiled.entities.length;
    requireElement('metric-1').textContent = compiled.primitives.length;
    requireElement('metric-2').textContent = `${duration.toFixed(1)} ms`;
    report.textContent = JSON.stringify({
      revision: compiled.revision,
      previewed: objects.length,
      omitted: compiled.primitives.length - objects.length,
      materials: compiled.materials.map(item => item.id),
      history: world.getHistory(),
      entities: compiled.entities.map(item => ({ id: item.id, type: item.type })),
    }, null, 2);
    source.value = JSON.stringify(world.getSourceDocument(), null, 2);
    showStatus(`Compiled ${objects.length} boxes · ${compiled.primitives.length - objects.length} omitted · Anyo headless runtime`);
  }

  async function execute(operation) {
    if (busy || disposed) return;
    busy = true;
    const buttons = [...document.querySelectorAll('button')];
    buttons.forEach(button => { button.disabled = true; });
    try {
      const start = performance.now();
      await operation();
      await world.whenReady();
      if (!disposed) refresh(performance.now() - start);
    } catch (error) {
      if (!disposed) showStatus(error.message || String(error), true);
    } finally {
      busy = false;
      if (!disposed) buttons.forEach(button => { button.disabled = false; });
    }
  }

  function compileSource() {
    return execute(async () => {
      const document = JSON.parse(source.value);
      const validation = inspectWorldDocument(document);
      if (!validation.valid) throw new Error(validation.errors.map(issue =>
        `${issue.path}: ${issue.message}`).join(' · '));
      await world.load(document);
    });
  }

  function listen(id, event, handler) {
    requireElement(id).addEventListener(event, handler,
      { signal: events.signal });
  }
  listen('apply', 'click', compileSource);
  listen('reset', 'click', () => execute(() => world.load(structuredClone(initialWorld))));
  listen('undo', 'click', () => execute(() => world.undo()));
  listen('redo', 'click', () => execute(() => world.redo()));
  listen('move', 'click', () => execute(async () => {
    const sculpture = world.getSourceDocument().entities.find(item => item.id === 'sculpture');
    if (!sculpture) throw new Error('The sculpture entity is missing.');
    const [x, y, z] = sculpture.position;
    await world.updateEntity('sculpture', { position: [x, y, z > 1 ? .45 : 1.5] });
  }));
  for (const id of ['yaw', 'pitch', 'zoom', 'wireframe']) {
    listen(id, 'input', () => {
      if (objects.length) drawScene(canvas, objects, readView());
    });
  }
  await execute(() => world.load(structuredClone(initialWorld)));
  return async () => {
    disposed = true;
    events.abort();
    await world.disposeAsync();
  };
}


// This is an orthographic mesh inspector, not the Sekai64 renderer.
// Anyo supplies all mesh topology; the viewport only projects and shades triangles.
function drawScene(canvas, objects, settings) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable.');

  const { width, height } = canvas;
  const yaw = settings.yaw * Math.PI / 180;
  const pitch = settings.pitch * Math.PI / 180;
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);

  function rotate([x, y, z]) {
    const horizontal = x * cosYaw - z * sinYaw;
    const depth = x * sinYaw + z * cosYaw;
    return [horizontal, y * cosPitch - depth * sinPitch,
      y * sinPitch + depth * cosPitch];
  }

  const points = objects.flatMap(({ mesh, position, scale }) => {
    const result = [];
    for (let index = 0; index < mesh.positions.length; index += 3) {
      result.push(rotate([
        mesh.positions[index] * scale[0] + position[0],
        mesh.positions[index + 1] * scale[1] + position[1],
        mesh.positions[index + 2] * scale[2] + position[2],
      ]));
    }
    return [result];
  });
  const vertices = points.flat();
  if (!vertices.length) throw new Error('No supported geometry was compiled.');

  const min = [Infinity, Infinity];
  const max = [-Infinity, -Infinity];
  for (const point of vertices) {
    for (let axis = 0; axis < 2; axis += 1) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  }
  const zoom = Math.min(
    width * .79 / Math.max(.001, max[0] - min[0]),
    height * .76 / Math.max(.001, max[1] - min[1]),
  ) * settings.zoom;
  const center = min.map((value, axis) => (value + max[axis]) / 2);
  const project = point => [
    width / 2 + (point[0] - center[0]) * zoom,
    height / 2 - (point[1] - center[1]) * zoom,
  ];

  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#263a44');
  background.addColorStop(1, '#142027');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#b7d7e012';
  context.lineWidth = 1;
  for (let index = -12; index <= 12; index += 1) {
    const lines = [
      [[index, -.5, -12], [index, -.5, 12]],
      [[-12, -.5, index], [12, -.5, index]],
    ];
    for (const line of lines) {
      const [a, b] = line.map(point => project(rotate(point)));
      context.beginPath();
      context.moveTo(...a);
      context.lineTo(...b);
      context.stroke();
    }
  }

  const faces = [];
  objects.forEach(({ mesh, color }, objectIndex) => {
    const coordinates = points[objectIndex];
    for (let index = 0; index < mesh.indices.length; index += 3) {
      const triangle = Array.from(mesh.indices.slice(index, index + 3),
        vertex => coordinates[vertex]);
      const [a, b, c] = triangle;
      const u = b.map((value, axis) => value - a[axis]);
      const v = c.map((value, axis) => value - a[axis]);
      const normal = [u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const length = Math.hypot(...normal) || 1;
      const shade = .46 + .54 * Math.abs((normal[0] * -.3
        + normal[1] * .75 + normal[2] * .55) / length);
      faces.push({ triangle, color, shade,
        depth: (a[2] + b[2] + c[2]) / 3 });
    }
  });
  // Larger camera-space depth is nearer; draw far triangles first.
  faces.sort((a, b) => a.depth - b.depth);
  for (const face of faces) {
    const [a, b, c] = face.triangle.map(project);
    const hex = /^#[0-9a-f]{6}$/i.test(face.color) ? face.color : '#9bc8cf';
    const rgb = [1, 3, 5].map(index => Math.round(
      parseInt(hex.slice(index, index + 2), 16) * face.shade));
    context.beginPath();
    context.moveTo(...a);
    context.lineTo(...b);
    context.lineTo(...c);
    context.closePath();
    context.fillStyle = `rgb(${rgb.join(',')})`;
    context.fill();
    if (settings.wireframe) {
      context.strokeStyle = '#c4eaf064';
      context.lineWidth = .7;
      context.stroke();
    }
  }
}

function readView() {
  return {
    yaw: Number(requireElement('yaw').value),
    pitch: Number(requireElement('pitch').value),
    zoom: Number(requireElement('zoom').value),
    wireframe: requireElement('wireframe').checked,
  };
}
