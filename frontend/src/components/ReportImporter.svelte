<script>
  import { currentPage, viewerData } from '../lib/pageStore.js';
  
  let showModal = false;
  let jsonInput = '';
  let parseError = '';
  let file;

  function openModal() {
    showModal = true;
    jsonInput = '';
    parseError = '';
    file = null;
  }

  function closeModal() {
    showModal = false;
    jsonInput = '';
    parseError = '';
    file = null;
  }

  function handleImport() {
    parseError = '';
    
    if (!jsonInput.trim()) {
      parseError = 'Please paste JSON data or upload a file';
      return;
    }

    try {
      const data = JSON.parse(jsonInput);
      
      // Validate the structure
      if (!data.comparisonId || !data.results || !Array.isArray(data.results)) {
        parseError = 'Invalid comparison JSON format. Missing required fields.';
        return;
      }

      // Validate each result has required fields
      for (const result of data.results) {
        if (!result.name || !result.responseTimes) {
          parseError = 'Invalid result format in JSON data.';
          return;
        }
      }

      // Set the viewer data and navigate to viewer page
      $viewerData = data;
      $currentPage = 'viewer';
      closeModal();
    } catch (error) {
      parseError = 'Invalid JSON format: ' + error.message;
    }
  }

  function handleFileUpload(event) {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      jsonInput = e.target.result;
    };
    reader.onerror = () => {
      parseError = 'Failed to read file';
    };
    reader.readAsText(uploadedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        jsonInput = e.target.result;
      };
      reader.readAsText(droppedFile);
    }
  }

  function handleDragOver(event) {
    event.preventDefault();
  }
</script>

<button on:click={openModal} class="secondary">
  📊 View Saved Report
</button>

{#if showModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="modal-overlay" on:click={closeModal}>
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="modal-content" on:click|stopPropagation>
      <div class="modal-header">
        <h3>Import Comparison Report</h3>
        <button class="close-btn" on:click={closeModal}>×</button>
      </div>

      <div class="modal-body">
        <p class="help-text">
          Import a previously exported JSON report to view the results again.
        </p>

        <div class="upload-section">
          <label for="file-upload" class="file-label">
            📁 Upload JSON File
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".json,application/json"
            on:change={handleFileUpload}
            bind:this={file}
          />
        </div>

        <div class="divider">
          <span>OR</span>
        </div>

        <label for="json-input">Paste JSON:</label>
        <textarea
          id="json-input"
          bind:value={jsonInput}
          on:drop={handleDrop}
          on:dragover={handleDragOver}
          placeholder="Paste your exported JSON here or drag & drop a file..."
          rows="12"
        />

        {#if parseError}
          <div class="error">
            ⚠️ {parseError}
          </div>
        {/if}

        <div class="info">
          💡 Tip: You can export JSON reports by clicking "📥 Export JSON" on any comparison result.
        </div>
      </div>

      <div class="modal-footer">
        <button on:click={closeModal} class="secondary">
          Cancel
        </button>
        <button on:click={handleImport} class="primary">
          View Report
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
    margin-bottom: 1.5rem;
  }

  .upload-section {
    margin-bottom: 1.5rem;
  }

  .file-label {
    display: inline-block;
    padding: 0.75rem 1.5rem;
    background: rgba(100, 108, 255, 0.2);
    border: 2px dashed #646cff;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 500;
  }

  .file-label:hover {
    background: rgba(100, 108, 255, 0.3);
    border-color: #535bf2;
  }

  input[type="file"] {
    display: none;
  }

  .divider {
    text-align: center;
    margin: 1.5rem 0;
    position: relative;
  }

  .divider::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background: rgba(255, 255, 255, 0.1);
  }

  .divider span {
    background: #1a1a1a;
    padding: 0 1rem;
    position: relative;
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.9em;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
  }

  textarea {
    width: 100%;
    padding: 0.75rem;
    border: 2px dashed rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: white;
    font-family: 'Courier New', monospace;
    font-size: 0.85em;
    resize: vertical;
    transition: border-color 0.3s;
  }

  textarea:focus {
    outline: none;
    border-color: #646cff;
    border-style: solid;
  }

  textarea:drag-over {
    border-color: #646cff;
    background: rgba(100, 108, 255, 0.1);
  }

  .error {
    margin-top: 1rem;
  }

  .info {
    margin-top: 1rem;
    padding: 0.75rem;
    background: rgba(100, 108, 255, 0.1);
    border-left: 3px solid #646cff;
    border-radius: 4px;
    font-size: 0.9em;
    color: rgba(255, 255, 255, 0.8);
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

    .divider::before {
      background: rgba(0, 0, 0, 0.1);
    }

    .divider span {
      background: white;
      color: rgba(0, 0, 0, 0.5);
    }

    textarea {
      background: white;
      color: #213547;
      border-color: rgba(0, 0, 0, 0.2);
    }

    .info {
      background: rgba(100, 108, 255, 0.1);
      color: rgba(0, 0, 0, 0.8);
    }
  }
</style>
