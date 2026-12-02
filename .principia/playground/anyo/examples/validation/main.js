export const validWorld = {
  version: '0.9',
  units: 'meters',
  entities: [{ id: 'cube', type: 'box', size: [1, 1, 1] }],
};

// Namespace IDs to avoid native DOM property collisions during sanitization.
function requireElement(id) {
  const element = document.getElementById(`anyo-${id}`);

  if (!element) {
    throw new Error(`Missing Anyo Playground element: #anyo-${id}. Check the HTML source.`);
  }

  return element;
}

export function run({ module }) {
  const { inspectWorldDocument } = module;
  const source = requireElement('source');
  const status = requireElement('status');
  const events = new AbortController();

  function validate() {
    try {
      const result = inspectWorldDocument(JSON.parse(source.value));
      requireElement('metric-0').textContent = result.valid ? 'Yes' : 'No';
      requireElement('metric-1').textContent = result.errors.length;
      requireElement('metric-2').textContent = result.warnings.length;
      requireElement('report').textContent = JSON.stringify(result.issues, null, 2);
      status.textContent = result.valid ? 'World validation passed.' : 'Review the reported issues.';
      status.classList.toggle('error', !result.valid);
    } catch (error) {
      for (let index = 0; index < 3; index += 1) {
        requireElement(`metric-${index}`).textContent = '—';
      }
      requireElement('report').textContent = error.message;
      status.textContent = 'Could not inspect the document.';
      status.classList.add('error');
    }
  }

  function load(document) {
    source.value = JSON.stringify(document, null, 2);
    validate();
  }
  requireElement('validate').addEventListener('click', validate, { signal: events.signal });
  requireElement('valid').addEventListener('click', () => load(validWorld), { signal: events.signal });
  requireElement('invalid').addEventListener('click', () => load({
    ...validWorld, version: '99.0',
  }), { signal: events.signal });
  load(validWorld);
  return () => events.abort();
}
