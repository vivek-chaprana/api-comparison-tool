<script>
  export let progress = {};
  export let apis = [];

  function getProgressForApi(apiName) {
    return progress[apiName] || { progress: 0, currentIteration: 0, totalIterations: 0 };
  }
</script>

<div class="progress-container">
  <h2>📊 Testing Progress</h2>

  {#each apis as api}
    {@const apiProgress = getProgressForApi(api.name)}
    <div class="progress-card">
      <div class="progress-header">
        <h3>{api.name}</h3>
        <span class="progress-text">
          {apiProgress.currentIteration} / {apiProgress.totalIterations}
        </span>
      </div>
      
      <div class="progress-bar-container">
        <div 
          class="progress-bar" 
          style="width: {apiProgress.progress}%"
        />
      </div>
      
      <div class="progress-percentage">
        {apiProgress.progress}%
      </div>
    </div>
  {/each}
</div>

<style>
  .progress-container {
    background: rgba(255, 255, 255, 0.05);
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
  }

  .progress-card {
    background: rgba(255, 255, 255, 0.03);
    padding: 1.5rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .progress-header h3 {
    margin: 0;
  }

  .progress-text {
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.9em;
  }

  .progress-bar-container {
    width: 100%;
    height: 24px;
    background: rgba(0, 0, 0, 0.3);
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 0.5rem;
  }

  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, #646cff 0%, #535bf2 100%);
    transition: width 0.3s ease;
    border-radius: 12px;
  }

  .progress-percentage {
    text-align: right;
    font-size: 0.9em;
    color: rgba(255, 255, 255, 0.7);
    font-weight: 500;
  }

  @media (prefers-color-scheme: light) {
    .progress-container {
      background: rgba(0, 0, 0, 0.03);
    }

    .progress-card {
      background: rgba(0, 0, 0, 0.02);
      border-color: rgba(0, 0, 0, 0.1);
    }

    .progress-text,
    .progress-percentage {
      color: rgba(0, 0, 0, 0.7);
    }

    .progress-bar-container {
      background: rgba(0, 0, 0, 0.1);
    }
  }
</style>
