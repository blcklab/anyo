export const presets = {
  "Architectural vessel": {
    "kind": "loft",
    "sections": [
      {
        "z": -1.2,
        "profile": {
          "points": [
            [
              -0.7,
              -0.7
            ],
            [
              0.7,
              -0.7
            ],
            [
              0.7,
              0.7
            ],
            [
              -0.7,
              0.7
            ]
          ]
        }
      },
      {
        "z": 0,
        "profile": {
          "points": [
            [
              -1.2,
              -1.2
            ],
            [
              1.2,
              -1.2
            ],
            [
              1.2,
              1.2
            ],
            [
              -1.2,
              1.2
            ]
          ]
        }
      },
      {
        "z": 1.2,
        "profile": {
          "points": [
            [
              -0.55,
              -0.55
            ],
            [
              0.55,
              -0.55
            ],
            [
              0.55,
              0.55
            ],
            [
              -0.55,
              0.55
            ]
          ]
        }
      }
    ],
    "cap": true
  }
};

// Namespace IDs to avoid native DOM property collisions during sanitization.
function requireElement(id) {
  const element = document.getElementById(`anyo-${id}`);

  if (!element) {
    throw new Error(`Missing Anyo Playground element: #anyo-${id}. Check the HTML source.`);
  }

  return element;
}

export function run({ imports }) {
  const { buildGeometry } = imports.geometry;
  const canvas = requireElement('viewport');
  const source = requireElement('source');
  const select = requireElement('preset');
  const status = requireElement('status');
  const events = new AbortController();
  let objects = [];

  for (const name of Object.keys(presets)) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.append(option);
  }

  function compile() {
    try {
      const definition = JSON.parse(source.value);
      const start = performance.now();
      const result = buildGeometry(definition, {
        limits: { maxGeometryVertices: 30000, maxGeometryIndices: 90000 },
      });
      const duration = performance.now() - start;
      const mesh = result.mesh;
      if (mesh.indices.length > 90000) throw new Error('Preview triangle budget exceeded.');
      const next = [{ mesh, position: [0, 0, 0], scale: [1, 1, 1], color: '#a8c7cc' }];
      drawScene(canvas, next, readView());
      objects = next;
      requireElement('metric-0').textContent = (mesh.positions.length / 3).toLocaleString();
      requireElement('metric-1').textContent = (mesh.indices.length / 3).toLocaleString();
      requireElement('metric-2').textContent = `${duration.toFixed(1)} ms`;
      requireElement('report').textContent = JSON.stringify({
        key: result.key, bounds: mesh.bounds, groups: mesh.groups,
        normals: mesh.normals?.length ?? 0, uv: mesh.uvs?.length ?? 0,
        source: result.source,
      }, null, 2);
      status.textContent = 'Compiled using Anyo · real indexed mesh · renderer-neutral preview';
      status.classList.remove('error');
    } catch (error) {
      status.textContent = error.message || String(error);
      status.classList.add('error');
    }
  }

  function reset() {
    source.value = JSON.stringify(presets[select.value], null, 2);
    compile();
  }

  function listen(id, event, handler) {
    requireElement(id).addEventListener(event, handler,
      { signal: events.signal });
  }
  listen('preset', 'change', reset);
  listen('apply', 'click', compile);
  listen('reset', 'click', reset);
  for (const id of ['yaw', 'pitch', 'zoom', 'wireframe']) {
    listen(id, 'input', () => {
      if (objects.length) drawScene(canvas, objects, readView());
    });
  }
  reset();
  return () => events.abort();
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
