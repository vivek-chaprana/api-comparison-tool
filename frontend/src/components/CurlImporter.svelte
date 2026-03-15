<script>
  import { parseCurl, isCurlCommand, formatHeaders, formatBody } from '../lib/curlParser.js';
  
  export let onImport;
  
  let showModal = false;
  let curlInput = '';
  let parseError = '';

  function openModal() {
    showModal = true;
    curlInput = '';
    parseError = '';
  }

  function closeModal() {
    showModal = false;
    curlInput = '';
    parseError = '';
  }

  function handleImport() {
    parseError = '';
    
    if (!curlInput.trim()) {
      parseError = 'Please paste a curl command';
      return;
    }

    if (!isCurlCommand(curlInput)) {
      parseError = 'This does not appear to be a valid curl command';
      return;
    }

    try {
      const parsed = parseCurl(curlInput);
      
      if (!parsed.url) {
        parseError = 'Could not extract URL from curl command';
        return;
      }

      // Create API config
      const apiConfig = {
        name: `Imported API`,
        url: parsed.url,
        method: parsed.method,
        headers: formatHeaders(parsed.headers),
        body: formatBody(parsed.body)
      };

      // Call parent callback
      if (onImport) {
        onImport(apiConfig);
      }

      closeModal();
    } catch (error) {
      parseError = error.message;
    }
  }

  function handlePaste(event) {
    // Auto-detect curl from clipboard
    const text = event.clipboardData.getData('text');
    if (isCurlCommand(text)) {
      curlInput = text;
    }
  }
</script>

<button on:click={openModal} class="secondary">
  📋 Import from cURL
</button>

{#if showModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="modal-overlay" on:click={closeModal}>
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="modal-content" on:click|stopPropagation>
      <div class="modal-header">
        <h3>Import cURL Command</h3>
        <button class="close-btn" on:click={closeModal}>×</button>
      </div>

      <div class="modal-body">
        <p class="help-text">
          Paste a cURL command and we'll automatically extract the API configuration.
        </p>

        <div class="example-section">
          <strong>Example (Postman):</strong>
          <pre><code>curl --location 'https://api.example.com/users' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Bearer token123' \
  --data '&#123;"name": "John", "email": "john@example.com"&#125;'</code></pre>
        </div>

        <div class="example-section">
          <strong>Example (Chrome):</strong>
          <pre><code>curl 'https://api.example.com/users' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer token123'</code></pre>
        </div>

        <label for="curl-input">cURL Command:</label>
        <textarea
          id="curl-input"
          bind:value={curlInput}
          on:paste={handlePaste}
          placeholder="Paste your curl command here..."
          rows="8"
        />

        {#if parseError}
          <div class="error">
            ⚠️ {parseError}
          </div>
        {/if}
      </div>

      <div class="modal-footer">
        <button on:click={closeModal} class="secondary">
          Cancel
        </button>
        <button on:click={handleImport} class="primary">
          Import
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 1rem;
  }

  .modal-content {
    background: #1a1a1a;
    border-radius: 12px;
    max-width: 700px;
    width: 100%;
    max-height: 90vh;
    overflow: auto;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .modal-header h3 {
    margin: 0;
    font-size: 1.5em;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 2em;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    padding: 0;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    color: white;
  }

  .modal-body {
    padding: 1.5rem;
  }

  .help-text {
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 1rem;
  }

  .example-section {
    background: rgba(255, 255, 255, 0.05);
    padding: 1rem;
    border-radius: 8px;
    margin-bottom: 1.5rem;
    font-size: 0.9em;
  }

  .example-section pre {
    margin: 0.5rem 0 0 0;
    overflow-x: auto;
  }

  .example-section code {
    color: #4ae0b4;
    font-family: 'Courier New', monospace;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
  }

  textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: white;
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
    resize: vertical;
  }

  textarea:focus {
    outline: none;
    border-color: #646cff;
  }

  .error {
    margin-top: 1rem;
  }

  .modal-footer {
    padding: 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }

  @media (prefers-color-scheme: light) {
    .modal-content {
      background: white;
    }

    .modal-header,
    .modal-footer {
      border-color: rgba(0, 0, 0, 0.1);
    }

    .close-btn {
      color: rgba(0, 0, 0, 0.7);
    }

    .close-btn:hover {
      color: black;
    }

    .help-text {
      color: rgba(0, 0, 0, 0.7);
    }

    .example-section {
      background: rgba(0, 0, 0, 0.05);
    }

    .example-section code {
      color: #00a86b;
    }

    textarea {
      background: white;
      color: #213547;
      border-color: rgba(0, 0, 0, 0.2);
    }
  }
</style>
