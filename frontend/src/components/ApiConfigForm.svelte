<script>
  import CurlImporter from './CurlImporter.svelte';
  
  export let apis;
  export let testConfig;
  
  let nextId = 2;

  function addApi() {
    apis = [...apis, {
      id: nextId++,
      name: `API ${nextId - 1}`,
      url: '',
      method: 'GET',
      headers: '',
      body: ''
    }];
  }

  function removeApi(id) {
    if (apis.length > 1) {
      apis = apis.filter(api => api.id !== id);
    }
  }

  function updateApi(id, field, value) {
    apis = apis.map(api => 
      api.id === id ? { ...api, [field]: value } : api
    );
  }

  function handleCurlImport(apiConfig) {
    // Add imported API to the list
    apis = [...apis, {
      id: nextId++,
      ...apiConfig
    }];
  }
</script>

<div class="config-form">
  <h2>🔧 API Configuration</h2>
  
  <div class="apis-section">
    {#each apis as api, index (api.id)}
      <div class="api-card">
        <div class="api-header">
          <h3>API #{index + 1}</h3>
          <button 
            class="danger" 
            on:click={() => removeApi(api.id)}
            disabled={apis.length === 1}
          >
            Remove
          </button>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="name-{api.id}">Name</label>
            <input
              id="name-{api.id}"
              type="text"
              value={api.name}
              on:input={(e) => updateApi(api.id, 'name', e.target.value)}
              placeholder="e.g., Production API"
            />
          </div>

          <div class="form-field">
            <label for="method-{api.id}">Method</label>
            <select
              id="method-{api.id}"
              value={api.method}
              on:change={(e) => updateApi(api.id, 'method', e.target.value)}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="PATCH">PATCH</option>
            </select>
          </div>
        </div>

        <div class="form-field">
          <label for="url-{api.id}">URL *</label>
          <input
            id="url-{api.id}"
            type="url"
            value={api.url}
            on:input={(e) => updateApi(api.id, 'url', e.target.value)}
            placeholder="https://api.example.com/endpoint"
            required
          />
        </div>

        <div class="form-field">
          <label for="headers-{api.id}">
            Headers (JSON format)
            <span class="hint">Optional</span>
          </label>
          <textarea
            id="headers-{api.id}"
            value={api.headers}
            on:input={(e) => updateApi(api.id, 'headers', e.target.value)}
            placeholder="Authorization: Bearer token, Content-Type: application/json"
            rows="3"
          />
        </div>

        {#if api.method !== 'GET'}
          <div class="form-field">
            <label for="body-{api.id}">
              Request Body (JSON format)
              <span class="hint">Optional</span>
            </label>
            <textarea
              id="body-{api.id}"
              value={api.body}
              on:input={(e) => updateApi(api.id, 'body', e.target.value)}
              placeholder="key: value"
              rows="4"
            />
          </div>
        {/if}
      </div>
    {/each}

    <div class="action-buttons">
      <button on:click={addApi} class="secondary">
        ➕ Add Another API
      </button>
      <CurlImporter onImport={handleCurlImport} />
    </div>
  </div>

  <div class="test-config-section">
    <h3>⚙️ Test Configuration</h3>
    
    <div class="form-row">
      <div class="form-field">
        <label for="iterations">
          Iterations
          <span class="hint">Number of requests per API</span>
        </label>
        <input
          id="iterations"
          type="number"
          bind:value={testConfig.iterations}
          min="1"
          max="1000"
        />
      </div>

      <div class="form-field">
        <label for="concurrency">
          Concurrency
          <span class="hint">Max parallel requests</span>
        </label>
        <input
          id="concurrency"
          type="number"
          bind:value={testConfig.concurrency}
          min="1"
          max="50"
        />
      </div>

      <div class="form-field">
        <label for="timeout">
          Timeout (ms)
          <span class="hint">Request timeout</span>
        </label>
        <input
          id="timeout"
          type="number"
          bind:value={testConfig.timeout}
          min="1000"
          max="60000"
          step="1000"
        />
      </div>
    </div>
  </div>
</div>

<style>
  .config-form {
    background: rgba(255, 255, 255, 0.05);
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
  }

  .apis-section {
    margin-top: 1.5rem;
  }

  .api-card {
    background: rgba(255, 255, 255, 0.03);
    padding: 1.5rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .api-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .api-header h3 {
    margin: 0;
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .form-field {
    margin-bottom: 1rem;
  }

  .form-field label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .hint {
    font-size: 0.85em;
    color: rgba(255, 255, 255, 0.5);
    font-weight: normal;
  }

  input,
  select,
  textarea {
    width: 100%;
  }

  .action-buttons {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .test-config-section {
    margin-top: 2rem;
    padding-top: 2rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  @media (prefers-color-scheme: light) {
    .config-form {
      background: rgba(0, 0, 0, 0.03);
    }

    .api-card {
      background: rgba(0, 0, 0, 0.02);
      border-color: rgba(0, 0, 0, 0.1);
    }

    .test-config-section {
      border-top-color: rgba(0, 0, 0, 0.1);
    }

    .hint {
      color: rgba(0, 0, 0, 0.5);
    }
  }
</style>
