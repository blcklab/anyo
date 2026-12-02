export const validWorld = {
  version: '0.9',
  units: 'meters',
  entities: [{ id: 'cube', type: 'box', size: [1, 1, 1] }],
};

export function run({ module }) {
  const { inspectWorldDocument } = module;
  const source = document.querySelector('#source');
  const status = document.querySelector('#status');
  const events = new AbortController();

  function validate() {
    try {
      const result = inspectWorldDocument(JSON.parse(source.value));
      document.querySelector('#metric-0').textContent = result.valid ? 'Yes' : 'No';
      document.querySelector('#metric-1').textContent = result.errors.length;
      document.querySelector('#metric-2').textContent = result.warnings.length;
      document.querySelector('#report').textContent = JSON.stringify(result.issues, null, 2);
      status.textContent = result.valid ? 'World validation passed.' : 'Review the reported issues.';
      status.classList.toggle('error', !result.valid);
    } catch (error) {
      for (let index = 0; index < 3; index += 1) {
        document.querySelector(`#metric-${index}`).textContent = '—';
      }
      document.querySelector('#report').textContent = error.message;
      status.textContent = 'Could not inspect the document.';
      status.classList.add('error');
    }
  }

  function load(document) {
    source.value = JSON.stringify(document, null, 2);
    validate();
  }
  document.querySelector('#validate').addEventListener('click', validate, { signal: events.signal });
  document.querySelector('#valid').addEventListener('click', () => load(validWorld), { signal: events.signal });
  document.querySelector('#invalid').addEventListener('click', () => load({
    ...validWorld, version: '99.0',
  }), { signal: events.signal });
  load(validWorld);
  return () => events.abort();
}
