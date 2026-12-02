"use strict";
(() => {
  const tasks = window.EMBODIVERSE_TASKS || [];
  const simTaskList = document.getElementById("sidebar-sim-tasks");

  // Populate the 8 featured EmbodiVerse-100 task pages in the left sidebar under Simulation Tasks
  tasks.forEach(t => {
    if (!simTaskList) return;
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sidebar-link";
    btn.dataset.doc = `task-${t.id}`;
    btn.textContent = t.title;
    li.append(btn);
    simTaskList.append(li);
  });

  const DOC_PAGES = {
    "overview": {
      group: "Overview",
      title: "EmbodiVerse",
      subtitle: "Benchmarking General Physical Intelligence for Open-World Embodiments",
      html: `
        <h2 id="overview-of-embodiverse">Overview of EmbodiVerse</h2>
        <p>Existing benchmarks for physical AI remain concentrated on a narrow range of robotic platforms and activities. <strong>EmbodiVerse</strong> is the first large-scale benchmark focused on open-world embodiments and task scenarios. It comprises <strong>1,000 tasks spanning 143 embodiments</strong>, derived from real-world scenarios and constructed through a comprehensive real-to-sim pipeline with <strong>Newton</strong> physics and <strong>NVIDIA Isaac Sim</strong> rendering. Beyond ideal operating conditions, EmbodiVerse incorporates disruptions encountered in practical deployment, evaluating adaptation to missing configuration information, sensor faults, and actuator faults.</p>
        <p>For the community, we open-source <strong>EmbodiVerse-100</strong>, a compact set of <strong>100 tasks covering 100 embodiments</strong>, on <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener">Hugging Face (<code>MirroS-Lab/EmbodiVerse</code>)</a>, together with the lightweight Python SDK and setup guides in <a href="https://github.com/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener"><code>MirroS-Lab/EmbodiVerse</code></a>. VLM/LLM agents, VLAs, world action models (WAMs), and RL/IL policies connect through one unified <code>describe → observe → act</code> interface with step-level physics verification and rendered rollout videos.</p>

        <h2 id="capability-dimensions">Key Features</h2>
        <div class="doc-card-grid">
          <div class="doc-card">
            <h4>Open-World Coverage</h4>
            <p>1,000 tasks spanning 143 embodiments, from research arms, dexterous hands, and humanoids to tower cranes, crop harvesters, surgical systems, and underwater and orbital robots, with diverse morphologies, sensing and control mechanisms, and operating environments.</p>
          </div>
          <div class="doc-card">
            <h4>Real-World Grounding</h4>
            <p>Every task is derived from a real-world productive activity and set in a photorealistic scene that replicates the embodiment's operating environment, then validated for physical fidelity and task feasibility.</p>
          </div>
          <div class="doc-card">
            <h4>Disruption Testing</h4>
            <p>Embodiment disruptions withhold model files, degrade sensor feedback, or alter command execution, individually or in pairs, while task goals stay fixed to evaluate online adaptation.</p>
          </div>
          <div class="doc-card">
            <h4>Unified Interface &amp; Harnesses</h4>
            <p>A common observation–action interface and isolated code sandbox support direct, code, and policy control, and evaluate agents running in harnesses such as Claude Code and Codex CLI.</p>
          </div>
        </div>

        <h2 id="citations">Citations</h2>
        <p>If you use EmbodiVerse, EmbodiVerse-100 task packages, or leaderboard results in your research, please cite:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>BibTeX · EmbodiVerse Benchmark</span><button type="button" class="copy-code-btn" data-copy="@article{mirros2026embodiverse,\n  title   = {{EmbodiVerse}: Benchmarking General Physical Intelligence for Open-World Embodiments},\n  author  = {EmbodiVerse Team},\n  journal = {arXiv preprint arXiv:2612.xxxxx},\n  year    = {2026}\n}">Copy</button></div>
          <pre><code>@article{mirros2026embodiverse,
  title   = {{EmbodiVerse}: Benchmarking General Physical Intelligence for Open-World Embodiments},
  author  = {EmbodiVerse Team},
  journal = {arXiv preprint arXiv:2612.xxxxx},
  year    = {2026}
}</code></pre>
        </div>

        <h2 id="future-extensions">Core Simulation Capabilities</h2>
        <div class="doc-card-grid">
          <div class="doc-card">
            <h4>Multi-Physics Coupling</h4>
            <p>Newton physics coupled with Isaac Sim RTX rendering across rigid bodies, articulated mechanisms, cables, liquids, cloth, and granular materials.</p>
          </div>
          <div class="doc-card">
            <h4>Whole-Body &amp; Dexterous Control</h4>
            <p>Ranges from parallel-jaw arms and multi-finger dexterous hands to wheeled mobile manipulators, quadrupeds, hexapods, and humanoids.</p>
          </div>
          <div class="doc-card">
            <h4>Field &amp; Heavy Machinery</h4>
            <p>Cranes, excavators, aircraft tractors, forestry forwarders, and construction robots operating under realistic contact and payload dynamics.</p>
          </div>
          <div class="doc-card">
            <h4>Extreme Environments</h4>
            <p>Orbital free-flyers, lunar landers, underwater ROVs, and rotorcraft with buoyancy, drag, thruster, and variable-gravity dynamics.</p>
          </div>
        </div>
      `
    },

    "usage-overview": {
      group: "Quick Start & Usage",
      title: "Quick Start via Agentic Setup",
      subtitle: "Instructions for quick agentic setup. Enjoy running EmbodiVerse-100 locally on Ubuntu + NVIDIA RTX GPU with an AI coding agent!",
      html: `
        <h2 id="ai-agent-quickstart">1. Setup with Your AI Coding Agent</h2>
        <p>Clone the official release repository on your Ubuntu + NVIDIA RTX GPU machine:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Clone Official Release Repository</span><button type="button" class="copy-code-btn" data-copy="git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client && cd embodiverse-client">Copy</button></div>
          <pre><code>git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client && cd embodiverse-client</code></pre>
        </div>
        <p>We recommend to install via coding agent. Open your coding agent (<strong>Claude Code</strong>, <strong>Codex</strong>, <strong>Gemini CLI</strong>, <strong>Cursor</strong>, or <strong>Antigravity</strong>) inside <code>embodiverse-client</code> and run the built-in setup skill (<code>skills/embodiverse-quickstart/SKILL.md</code>) with one prompt:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>prompt · Automated Setup &amp; Live GPU Rollout</span><button type="button" class="copy-code-btn" data-copy="Follow skills/embodiverse-quickstart/SKILL.md to set up EmbodiVerse and run a live GPU rollout.">Copy</button></div>
          <pre><code>Follow \`skills/embodiverse-quickstart/SKILL.md\` to set up EmbodiVerse and run a live GPU rollout.</code></pre>
        </div>
        <p>The skill inspects your GPU, driver, and disk capacity, installs <code>embodiverse-client</code>, runs the 5-second CPU mock check, downloads <strong>EmbodiVerse-100</strong> from Hugging Face, installs the Isaac Sim + Newton + Blender 5.2.3 LTS runtime, launches <code>E001-T201</code> on GPU, and records corresponding <code>rollout.mp4</code>.</p>

        <h2 id="workflow-overview">2. Local Evaluation vs. Official Evaluation</h2>
        <p>Besides local evaluation, you can also participate in the official evaluation process after finishing the application. The official evaluation contains full evaluation on EmbodiVerse:</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr><th>Type</th><th>Task Suite</th><th>Where It Runs</th><th>Purpose</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Local Evaluation</strong></td><td><strong>EmbodiVerse-100</strong> (100 tasks with 100 embodiments)</td><td>Your Ubuntu + NVIDIA RTX GPU machine</td><td>Install SDK, integrate your agent/policy via local client, debug rollouts and render videos</td></tr>
              <tr><td><strong>Official Evaluation</strong></td><td><strong>Full EmbodiVerse benchmark</strong></td><td>Official MirroS GPU evaluation cluster</td><td>Standardized scoring with step-level verification across Model API, Policy SDK, or Docker/Checkpoint tracks</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="next-steps">3. Manual Step-by-Step Guides</h2>
        <div class="doc-card-grid">
          <a class="doc-card" href="#install-and-download">
            <h4>1. Install &amp; Download →</h4>
            <p>Install <code>embodiverse-client</code>, run the CPU mock check, download EmbodiVerse-100 shards, and install Isaac Sim + Newton + Blender 5.2.3 LTS.</p>
          </a>
          <a class="doc-card" href="#running-tasks">
            <h4>2. Launch Tasks &amp; Video →</h4>
            <p>Start any installed task via <code>ev_client.py</code> or the browser console, record <code>rollout.mp4</code>, and forward ports over SSH.</p>
          </a>
          <a class="doc-card" href="#sdk-interface">
            <h4>3. Python SDK (LocalClient) →</h4>
            <p>Connect VLM/LLM agents, VLAs, WAMs, or RL/IL policies through the unified <code>describe → observe → act</code> loop.</p>
          </a>
          <a class="doc-card" href="#submission">
            <h4>4. Official Evaluation →</h4>
            <p>Apply via the Evaluation Portal to schedule standardized scoring and official Leaderboard publication.</p>
          </a>
        </div>
      `
    },

    "install-and-download": {
      group: "Quick Start & Usage",
      title: "Manual Setup",
      subtitle: "Instructions for manual setup, including Prerequisites, SDK installation, EmbodiVerse-100 download from Hugging Face, and one-time Isaac Sim + Newton + Blender 5.2.3 LTS runtime setup.",
      html: `
        <h2 id="prerequisites">1. Hardware &amp; System Prerequisites</h2>
        <ul>
          <li><strong>OS &amp; Architecture</strong>: <strong>Ubuntu 22.04 LTS or 24.04 LTS</strong> (<code>x86_64</code>, <code>GLIBC &gt;= 2.35</code>), regular non-root user with <code>sudo</code> privileges.</li>
          <li><strong>GPU &amp; Driver</strong>: <strong>NVIDIA RTX GPU</strong> with <strong>&gt;= 12 GB free VRAM</strong> (16–24+ GB recommended) and NVIDIA Linux Driver <code>535.129+</code> (<code>550+</code> recommended) supporting CUDA, Vulkan, and headless EGL.</li>
          <li><strong>Disk Space</strong>: <strong>&gt;= 150 GB free</strong> for the full 100-task <strong>EmbodiVerse-100</strong> release (~28 GB runtime + ~90 GB task shards + RTX shader caches; <strong>&gt;= 45 GB free</strong> for a single starter task).</li>
          <li><strong>Python Environment</strong>: Use <strong>Python 3.12</strong> in one Conda environment for both SDK and simulator wheels (<code>cp312</code>). If your policy requires Python <code>3.10</code> or <code>3.11</code>, install <code>embodiverse-client</code> in your policy environment and keep the simulator in a dedicated Python <code>3.12</code> environment.</li>
        </ul>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Install Required System Libraries</span><button type="button" class="copy-code-btn" data-copy="sudo apt-get update && sudo apt-get install -y \\\n  git curl ca-certificates xz-utils acl ffmpeg \\\n  libvulkan1 vulkan-tools libegl1 libgl1 libglu1-mesa \\\n  libgomp1 libatomic1 libx11-6 libxext6 libxi6 libxfixes3 libxrender1 libxkbcommon0 \\\n  libxrandr2 libxcursor1 libxxf86vm1 libsm6 libice6 \\\n  python3 python3-venv">Copy</button></div>
          <pre><code>sudo apt-get update && sudo apt-get install -y \\
  git curl ca-certificates xz-utils acl ffmpeg \\
  libvulkan1 vulkan-tools libegl1 libgl1 libglu1-mesa \\
  libgomp1 libatomic1 libx11-6 libxext6 libxi6 libxfixes3 libxrender1 libxkbcommon0 \\
  libxrandr2 libxcursor1 libxxf86vm1 libsm6 libice6 \\
  python3 python3-venv</code></pre>
        </div>

        <h2 id="install-client-sdk">2. Install <code>embodiverse-client</code> &amp; Run 5-Second Mock Check</h2>
        <p>Clone the official release repository, install the lightweight client SDK plus <code>huggingface_hub</code>, and run a CPU-only protocol check:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Install SDK (Conda Python 3.12) &amp; Verify Protocol</span><button type="button" class="copy-code-btn" data-copy="git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client\ncd embodiverse-client\n\nconda create -n embodiverse python=3.12 -y\nconda activate embodiverse\npip install -U pip\npip install . huggingface_hub\n\n# 5-second CPU-only protocol &amp; video check\npython examples/minimal_example.py --mock">Copy</button></div>
          <pre><code>git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client
cd embodiverse-client

conda create -n embodiverse python=3.12 -y
conda activate embodiverse
pip install -U pip
pip install . huggingface_hub

# 5-second CPU-only protocol &amp; video check
python examples/minimal_example.py --mock</code></pre>
        </div>
        <p>This writes <code>minimal_out/rollout.mp4</code>, <code>minimal_out/frames/</code>, <code>description.json</code>, and <code>rollout_summary.json</code> using the exact closed-loop contract for starter task <code>E001-T201</code>.</p>

        <h2 id="download-task-package">3. Download EmbodiVerse-100 from Hugging Face</h2>
        <p>EmbodiVerse-100 uses a <strong>Shared Core + Per-Task Shard</strong> layout on <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener"><code>MirroS-Lab/EmbodiVerse</code></a> (<code>embodiverse-core.tar.gz</code> + <code>tasks/&lt;TaskID&gt;.tar.gz</code>). Download all 100 tasks or a single starter shard:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Download All 100 Tasks (Default) &amp; Unpack Core</span><button type="button" class="copy-code-btn" data-copy="# Run \`hf auth login\` first if prompted\nhf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env\ntar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env">Copy</button></div>
          <pre><code># Run \`hf auth login\` first if prompted
hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env
tar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env</code></pre>
        </div>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Optional: Download a Single Starter Task (E001-T201)</span><button type="button" class="copy-code-btn" data-copy="hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env \\\n  manifest.json embodiverse-core.tar.gz tasks/E001-T201.tar.gz\ntar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env">Copy</button></div>
          <pre><code>hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env \\
  manifest.json embodiverse-core.tar.gz tasks/E001-T201.tar.gz
tar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env</code></pre>
        </div>

        <h2 id="install-runtime">4. Install Isaac Sim + Newton + Blender 5.2.3 LTS &amp; Register Shards</h2>
        <p>All Isaac Sim and Newton dependencies install directly as pinned Python <code>3.12</code> wheels via <code>uv pip</code>, followed by portable <strong>Blender 5.2.3 LTS</strong> (<code>/opt/blender</code>). No Omniverse Launcher is required.</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Option A: Install into Active Conda Environment (Recommended)</span><button type="button" class="copy-code-btn" data-copy="pip install uv==0.13.0\nuv pip install --python &quot;$CONDA_PREFIX/bin/python&quot; \\\n  --default-index https://pypi.org/simple \\\n  --index https://pypi.nvidia.com \\\n  --index-strategy unsafe-best-match \\\n  -r ./task_env/requirements/task-runtime.txt\n\n# Portable Blender 5.2.3 LTS to /opt/blender\nsudo bash ./task_env/tooling/install_blender.sh\n\n# Register downloaded task shards &amp; start the local service\nsudo python3 ./task_env/tooling/install_local.py">Copy</button></div>
          <pre><code>pip install uv==0.13.0
uv pip install --python "$CONDA_PREFIX/bin/python" \\
  --default-index https://pypi.org/simple \\
  --index https://pypi.nvidia.com \\
  --index-strategy unsafe-best-match \\
  -r ./task_env/requirements/task-runtime.txt

# Portable Blender 5.2.3 LTS to /opt/blender
sudo bash ./task_env/tooling/install_blender.sh

# Register downloaded task shards &amp; start the local service
sudo python3 ./task_env/tooling/install_local.py</code></pre>
        </div>
        <div class="doc-callout">
          <strong class="callout-title">Standalone Runtime &amp; Custom Disks</strong>
          <p>Without Conda, run <code>sudo bash ./task_env/tooling/install_runtime.sh</code> (bootstraps Python 3.12 + runtime into <code>/opt/embodiverse-runtime</code> and Blender 5.2.3 LTS into <code>/opt/blender</code>), then run <code>sudo python3 ./task_env/tooling/install_local.py</code>. Pass <code>--install-root /data/embodiverse-task</code> to store shards on a larger volume or <code>--runtime "$HOME/miniconda3/envs/embodiverse-sim"</code> for a separate simulation environment.</p>
        </div>
      `
    },

    "running-tasks": {
      group: "Quick Start & Usage",
      title: "Launch Tasks & Record Video",
      subtitle: "Start any EmbodiVerse-100 task via CLI or browser console, record rendered MP4 videos, and work seamlessly on remote headless GPU servers.",
      html: `
        <h2 id="launch-gpu-task">1. Launch a Task on GPU</h2>
        <p>Registration automatically generates <code>~/.embodiverse/connection.json</code>. Start a task via the terminal CLI or the interactive local browser console; on first launch, explicitly accept the EmbodiVerse asset terms and NVIDIA runtime terms.</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Launch via CLI (ev_client.py)</span><button type="button" class="copy-code-btn" data-copy="# List all locally installed task IDs\npython ./task_env/tooling/ev_client.py tasks\n\n# Launch starter task E001-T201 and wait until READY (type I AGREE on first launch)\npython ./task_env/tooling/ev_client.py start --task E001-T201">Copy</button></div>
          <pre><code># List all locally installed task IDs
python ./task_env/tooling/ev_client.py tasks

# Launch starter task E001-T201 and wait until READY (type I AGREE on first launch)
python ./task_env/tooling/ev_client.py start --task E001-T201</code></pre>
        </div>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Or Launch via Local Browser Console (Port 8878)</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/console.py --port 8878">Copy</button></div>
          <pre><code>python ./task_env/tooling/console.py --port 8878</code></pre>
        </div>
        <p>Open <code>http://127.0.0.1:8878</code> to select any installed task from a dropdown, set seed or lighting parameters, inspect live RGB camera views, and launch or stop tasks.</p>

        <h2 id="record-video">2. Run Closed-Loop Control &amp; Save <code>rollout.mp4</code></h2>
        <p>Once the task reports <strong>READY</strong>, run the closed-loop example to collect observations, step actions, and encode an H.264 rollout video automatically:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Run 15 Steps &amp; Record Rendered Video</span><button type="button" class="copy-code-btn" data-copy="python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_out\n\n# Optional: record a specific public camera stream\npython examples/minimal_example.py --steps 15 --camera camera_0 --fps 5 --out ./gpu_eval_cam0">Copy</button></div>
          <pre><code>python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_out

# Optional: record a specific public camera stream
python examples/minimal_example.py --steps 15 --camera camera_0 --fps 5 --out ./gpu_eval_cam0</code></pre>
        </div>
        <ul>
          <li><code>./gpu_eval_out/rollout.mp4</code> — H.264 (<code>yuv420p</code>) video compiled from per-step camera observations.</li>
          <li><code>./gpu_eval_out/frames/frame_0000.png …</code> — per-step RGB frames captured before action 1 and after each <code>act()</code> call.</li>
          <li><code>./gpu_eval_out/description.json</code> &amp; <code>rollout_summary.json</code> — task prompt, camera list, channel bounds, and rollout trace summary.</li>
        </ul>

        <h2 id="switch-stop">3. Switch Tasks &amp; Free GPU Memory</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Switch to Another EmbodiVerse-100 Task &amp; Stop</span><button type="button" class="copy-code-btn" data-copy="# Switching automatically stops the previous session and cleans its temporary workspace\npython ./task_env/tooling/ev_client.py start --task E086-T301\npython examples/minimal_example.py --steps 15 --out ./gpu_eval_E086\n\n# Stop active GPU simulation and release VRAM\npython ./task_env/tooling/ev_client.py stop">Copy</button></div>
          <pre><code># Switching automatically stops the previous session and cleans its temporary workspace
python ./task_env/tooling/ev_client.py start --task E086-T301
python examples/minimal_example.py --steps 15 --out ./gpu_eval_E086

# Stop active GPU simulation and release VRAM
python ./task_env/tooling/ev_client.py stop</code></pre>
        </div>

        <h2 id="headless-ssh">4. Headless GPU Servers &amp; SSH Port Forwarding</h2>
        <p>When running on a remote Linux RTX server, forward the browser console port (<code>8878</code>) to your laptop while keeping port numbers identical on both sides:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Forward Local Console over SSH</span><button type="button" class="copy-code-btn" data-copy="ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@YOUR_GPU_SERVER">Copy</button></div>
          <pre><code>ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@YOUR_GPU_SERVER</code></pre>
        </div>
        <p>To run your policy on a separate workstation while simulation stays on the remote GPU server, copy <code>~/.embodiverse/connection.json</code> (<code>chmod 600</code>) and forward the exact loopback port listed inside its <code>endpoint</code> field.</p>
      `
    },

    "sdk-interface": {
      group: "Quick Start & Usage",
      title: "Python SDK (LocalClient)",
      subtitle: "Zero-simulator-dependency Python interface for connecting VLM/LLM agents, VLAs, WAMs, and RL/IL policies.",
      html: `
        <h2 id="python-sdk-usage">1. Core Policy Loop (<code>LocalClient</code>)</h2>
        <p><code>embodiverse-client</code> uses only the Python standard library (Python 3.10–3.12) and communicates with the active local task service over <code>127.0.0.1</code> HTTP/JSON. <code>LocalClient.from_connection()</code> loads <code>~/.embodiverse/connection.json</code> automatically:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · LocalClient Closed-Loop Interaction</span><button type="button" class="copy-code-btn" data-copy="from pathlib import Path\nfrom embodiverse_client import LocalClient\n\nenv = LocalClient.from_connection()  # Loads ~/.embodiverse/connection.json\n\n# 1. Inspect installed tasks &amp; service state\nprint(env.tasks())\nprint(env.status())\n\n# 2. Fetch task instruction, control clock, channel bounds, and camera list\nspec = env.describe()\n\n# 3. Read current joint/sensor state and primary RGB image\nobs = env.observe()\nPath(&quot;camera_0.png&quot;).write_bytes(env.image())\n\n# 4. Under nominal conditions, inspect public robot URDF and meshes\nfor rel_path in env.model_files().get(&quot;files&quot;, []):\n    raw_bytes = env.read_model(rel_path)\n\n# 5. Send channel targets for \`steps\` ticks (omitted channels hold their target)\nobs = env.act(\n    {&quot;targets&quot;: {&quot;control_0&quot;: 0.0}},\n    steps=10,\n    reasoning=&quot;Hold pose while inspecting initial scene&quot;,\n)\n\n# 6. Optional early termination with an explicit reason\nif False:\n    env.give_up(reason=&quot;Target unreachable&quot;)">Copy</button></div>
          <pre><code>from pathlib import Path
from embodiverse_client import LocalClient

env = LocalClient.from_connection()  # Loads ~/.embodiverse/connection.json

# 1. Inspect installed tasks &amp; service state
print(env.tasks())
print(env.status())

# 2. Fetch task instruction, control clock, channel bounds, and camera list
spec = env.describe()

# 3. Read current joint/sensor state and primary RGB image
obs = env.observe()
Path("camera_0.png").write_bytes(env.image())

# 4. Under nominal conditions, inspect public robot URDF and meshes
for rel_path in env.model_files().get("files", []):
    raw_bytes = env.read_model(rel_path)

# 5. Send channel targets for \`steps\` ticks (omitted channels hold their target)
obs = env.act(
    {"targets": {"control_0": 0.0}},
    steps=10,
    reasoning="Hold pose while inspecting initial scene",
)

# 6. Optional early termination with an explicit reason
if False:
    env.give_up(reason="Target unreachable")</code></pre>
        </div>

        <h2 id="action-observation-contract">2. Action, Observation &amp; Verification Contract</h2>
        <ul>
          <li><strong>Anonymous Control Channels</strong>: Listed in <code>spec["task"]["action"]["channels"]</code> as <code>control_0</code>, <code>control_1</code>, etc. with <code>kind</code>, <code>unit</code>, <code>lower</code>, <code>upper</code>, and a one-line functional description. Continuous channels accept finite floats in <code>[lower, upper]</code>; discrete switch channels accept only <code>allowed_values</code> (e.g., <code>[0, 1]</code>).</li>
          <li><strong>Multi-Camera RGB Streams</strong>: <code>env.image()</code> returns PNG bytes from the primary public camera; <code>env.image(camera="&lt;camera_id&gt;")</code> fetches any public camera listed in <code>spec["task"]["cameras"]</code>.</li>
          <li><strong>Step-Level Verification</strong>: The simulator evaluates physical goal and safety predicates after every control step. There is no manual success-declaration action — <code>obs["terminated"]</code> flips to <code>True</code> automatically when task goals hold, a prohibited constraint fails, or simulated time expires.</li>
        </ul>

        <h2 id="custom-video-loop">3. Recording Videos from Your Own Policy</h2>
        <p>Reuse <code>encode_mp4_from_frames</code> from <code>examples/minimal_example.py</code> to compile saved per-step PNG observations into <code>rollout.mp4</code>:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · Save Rollout Frames &amp; Encode MP4</span><button type="button" class="copy-code-btn" data-copy="from pathlib import Path\nfrom embodiverse_client import LocalClient\nfrom examples.minimal_example import encode_mp4_from_frames\n\nout_dir = Path(&quot;./custom_rollout&quot;)\nframes_dir = out_dir / &quot;frames&quot;\nframes_dir.mkdir(parents=True, exist_ok=True)\n\nenv = LocalClient.from_connection()\nspec = env.describe()\nobs = env.observe()\n\nstep_idx = 0\n(frames_dir / f&quot;frame_{step_idx:04d}.png&quot;).write_bytes(env.image())\n\nwhile not obs.get(&quot;terminated&quot;, False) and step_idx &lt; 30:\n    action = {&quot;targets&quot;: {}}  # Populate targets from your agent/policy\n    obs = env.act(action, steps=10, reasoning=&quot;Advance toward goal&quot;)\n    step_idx += 1\n    (frames_dir / f&quot;frame_{step_idx:04d}.png&quot;).write_bytes(env.image())\n\nencode_mp4_from_frames(frames_dir, out_dir / &quot;rollout.mp4&quot;, fps=15)">Copy</button></div>
          <pre><code>from pathlib import Path
from embodiverse_client import LocalClient
from examples.minimal_example import encode_mp4_from_frames

out_dir = Path("./custom_rollout")
frames_dir = out_dir / "frames"
frames_dir.mkdir(parents=True, exist_ok=True)

env = LocalClient.from_connection()
spec = env.describe()
obs = env.observe()

step_idx = 0
(frames_dir / f"frame_{step_idx:04d}.png").write_bytes(env.image())

while not obs.get("terminated", False) and step_idx &lt; 30:
    action = {"targets": {}}  # Populate targets from your agent/policy
    obs = env.act(action, steps=10, reasoning="Advance toward goal")
    step_idx += 1
    (frames_dir / f"frame_{step_idx:04d}.png").write_bytes(env.image())

encode_mp4_from_frames(frames_dir, out_dir / "rollout.mp4", fps=15)</code></pre>
        </div>

        <h2 id="reference-templates">4. Reference Templates &amp; Unit Tests</h2>
        <ul>
          <li><code>examples/minimal_example.py</code> — end-to-end closed-loop runner with <code>--mock</code> CPU verification, GPU execution, and <code>rollout.mp4</code> encoding.</li>
          <li><code>examples/random_policy.py</code> — seeded <code>BoundedRandomPolicy</code> respecting continuous bounds and discrete <code>allowed_values</code>.</li>
          <li><code>examples/policy.py</code> — minimal stateful policy template implementing <code>reset(description)</code> and <code>act(observation)</code>.</li>
        </ul>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Run SDK Unit &amp; Protocol Tests</span><button type="button" class="copy-code-btn" data-copy="python -m pip install pytest\npython -m pytest -q tests">Copy</button></div>
          <pre><code>python -m pip install pytest
python -m pytest -q tests</code></pre>
        </div>
      `
    },

    "configurations": {
      group: "Quick Start & Usage",
      title: "Configurations",
      subtitle: "Physical units, camera frames, and the disruption conditions on EmbodiVerse-Disruptions set.",
      html: `
        <h2 id="physical-conventions">1. Coordinate Frames &amp; Physical Units</h2>
        <ul>
          <li><strong>World Units</strong>: Meters (<code>m</code>), Kilograms (<code>kg</code>), Seconds (<code>s</code>), and <strong>Z-Up</strong> right-handed world coordinates.</li>
          <li><strong>Control Channel Types</strong>: Position targets (<code>rad</code> / <code>m</code>), velocity targets (<code>rad/s</code> / <code>m/s</code>), discrete tool switches (<code>0 / 1</code>), and engine or thruster commands (<code>N</code> or duty cycle <code>[0, 1]</code>).</li>
          <li><strong>Public Cameras</strong>: Exposed sequentially as <code>camera_0</code>, <code>camera_1</code>, etc. at <strong>640×480 RGB</strong> (with depth where declared). Reviewer-only views (<code>overview</code>, <code>taskview</code>) are excluded from agent observations.</li>
        </ul>

        <h2 id="disruption-conditions">2. Evaluation Conditions on EmbodiVerse-Disruptions Set</h2>
        <p>EmbodiVerse evaluates physical adaptability across <strong>three disruption dimensions</strong> — <strong>Model Absence (<code>M</code>)</strong>, <strong>Observation Errors (<code>O</code>)</strong>, and <strong>Execution Errors (<code>E</code>)</strong>. We organize these into <strong>3 levels </strong>, including Nominal, Single-dimension, and Combined. Disruption parameters remain fixed and hidden throughout each episode while task goals and success criteria stay unchanged:</p>
        <div class="doc-table-wrap">
          <table class="doc-table" style="table-layout: fixed;">
            <colgroup>
              <col style="width: 25%;">
              <col style="width: 25%;">
              <col style="width: 50%;">
            </colgroup>
            <thead>
              <tr><th>Level</th><th>Dimension</th><th>Condition Specification</th></tr>
            </thead>
            <tbody>
              <tr><td><code>Nominal</code></td><td><strong>Nominal</strong></td><td>Complete embodiment model files (URDF + meshes), clean visual and proprioceptive observations, and nominal execution</td></tr>
              <tr><td><code>Single-dimension (M)</code></td><td><strong>Model Absence</strong></td><td>Embodiment URDF and mesh files withheld from the agent; morphology and kinematics must be inferred through interaction</td></tr>
              <tr><td><code>Single-dimension (O)</code></td><td><strong>Observation Errors</strong></td><td>Visual blur or masking on camera feeds, removal of selected camera views, or proprioceptive joint-state scaling, bias, and additive noise</td></tr>
              <tr><td><code>Single-dimension (E)</code></td><td><strong>Execution Errors</strong></td><td>Command delivery delays, locked joints, or restricted joint motion ranges</td></tr>
              <tr><td><code>Combined</code></td><td><strong>Two-Dimension Combined</strong></td><td>Simultaneous two-dimension disruptions combining <code>M + O</code>, <code>M + E</code>, or <code>O + E</code></td></tr>
            </tbody>
          </table>
        </div>
      `
    },

    "submission": {
      group: "Quick Start & Usage",
      title: "Official Evaluation & Leaderboard",
      subtitle: "Apply for standardized official scoring on EmbodiVerse after validating locally on EmbodiVerse-100.",
      html: `
        <div class="doc-card-grid">
          <a class="doc-card" href="./eval.html">
            <h4>Submit Evaluation Application →</h4>
            <p>Fill out the official evaluation form to schedule standardized runs for Model API, Policy SDK, or Docker/Checkpoint tracks.</p>
          </a>
          <a class="doc-card" href="./leaderboard.html">
            <h4>View Official Leaderboard →</h4>
            <p>Inspect verified rankings across foundation models, agent harnesses, and disruption levels.</p>
          </a>
        </div>

        <h2 id="evaluation-tracks">1. Supported Official Evaluation Tracks</h2>
        <ol>
          <li><strong>Model API</strong>: Provide a stable HTTPS VLM/LLM endpoint (OpenAI-compatible Responses, Chat Completions, or Anthropic Messages with vision and tool calling) to be evaluated under the standardized EmbodiVerse harness. Model weights stay on your infrastructure; credentials are exchanged privately with the evaluation committee after scheduling.</li>
          <li><strong>Policy SDK</strong>: Connect a remote policy service implementing the unified <code>describe → observe → image → act</code> contract to a scheduled official evaluation session.</li>
          <li><strong>Repo / Docker / Checkpoint</strong>: Provide a reproducible repository, Docker image, or checkpoint for committee-hosted execution on official GPU servers.</li>
        </ol>

        <h2 id="submission-workflow">2. How to Apply</h2>
        <ol>
          <li><strong>Validate Locally</strong>: Run your agent or policy locally on <strong>EmbodiVerse-100</strong> using <code>embodiverse-client</code> and confirm clean closed-loop rollouts.</li>
          <li><strong>Submit Application</strong>: Complete the application form on <a href="./eval.html">Eval &amp; Contribute</a> (never paste secret API keys into the public application form) or contact <code>embodiverse@mirros.ai</code>.</li>
          <li><strong>Standardized Execution &amp; Verification</strong>: Our team schedules your official evaluation run under uniform time limits, step-level physics verification, and config receipts.</li>
          <li><strong>Leaderboard Publication</strong>: Verified scores and rollout evidence are published to the official <a href="./leaderboard.html">Leaderboard</a>.</li>
        </ol>

        <h2 id="integrity-protocols">3. Evaluation Integrity &amp; Anti-Gaming Protocols</h2>
        <ul>
          <li><strong>Information Boundary</strong>: Agents receive only declared public instructions, control channel specs, public cameras, and permitted sensor readings. Privileged simulator states, evaluator tolerances, and hidden disruption parameters remain strictly evaluator-only.</li>
          <li><strong>Step-Level Verification</strong>: Success and failure predicates are evaluated solely from physics state inside the simulator after every control step.</li>
          <li><strong>Uniform Harness &amp; Reproducibility</strong>: Official runs record full action logs, intent statements, public observations, simulated time, and verifier receipts for auditing.</li>
        </ul>
      `
    },

    "sim-tasks": {
      group: "Simulation Tasks",
      title: "Simulation Tasks Overview",
      subtitle: "EmbodiVerse (1,000 tasks across 143 embodiments) and the open-source EmbodiVerse-100 release (100 tasks across 100 embodiments).",
      html: `
        <p><strong>EmbodiVerse</strong> provides <strong>1,000 physically validated simulation tasks</strong> across <strong>143 robot embodiments</strong> in NVIDIA Isaac Sim 5.1 + Newton Physics. Each task pairs a realistic USD scene and articulated embodiment with a plain-language instruction, public camera rig, anonymous control channels, and a step-level physics evaluator.</p>
        <p><strong>EmbodiVerse-100</strong> packages <strong>100 tasks across 100 embodiments</strong> as modular shards on <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener">Hugging Face (<code>MirroS-Lab/EmbodiVerse</code>)</a> for immediate local execution and policy development.</p>

        <h2 id="world-axis-orientation">World-Axis Orientation</h2>
        <p>All EmbodiVerse simulation scenes follow a unified right-handed Z-up coordinate convention:</p>
        <div class="axis-triad-box">
          <span>World Frame Triad:</span>
          <span class="axis-x">● X-Axis (Red · Forward)</span>
          <span class="axis-y">● Y-Axis (Green · Left)</span>
          <span class="axis-z">● Z-Axis (Blue · Up)</span>
        </div>
        <div class="doc-callout">
          <strong class="callout-title">Coordinate &amp; Camera Frame Convention</strong>
          <p>Scene and embodiment poses use meters (<code>m</code>) and <code>wxyz</code> quaternions. Public cameras stream 640×480 RGB images carrying resolution and simulation timestamps.</p>
        </div>

        <h2 id="task-domain-groups">Domain Coverage (5 Domains · EmbodiVerse-100 Breakdown)</h2>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr><th>Application Domain</th><th>Task Code Prefix</th><th>EmbodiVerse-100</th><th>Representative Scenarios</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Engineering</strong></td><td><code>T1xx</code></td><td>38 tasks · 38 embodiments</td><td>Drill pipe staging, masonry laying, pile driving, bearing press-fit, hexapod channel crossing, underwater valve work</td></tr>
              <tr><td><strong>Transport</strong></td><td><code>T2xx</code></td><td>28 tasks · 28 embodiments</td><td>Parcel label scanning, aircraft pushback, forklift pallet delivery, crane hoisting, baggage feeding, harbor navigation</td></tr>
              <tr><td><strong>Services</strong></td><td><code>T3xx</code></td><td>27 tasks · 27 embodiments</td><td>Humanoid dishwasher loading, dual-arm back massage, surgical needle transfer, assistive delivery, leaf sweeping</td></tr>
              <tr><td><strong>Agriculture</strong></td><td><code>T4xx</code></td><td>6 tasks · 6 embodiments</td><td>Apple harvesting, forestry log collection, tree-climbing branch pruning, selective crop care and spraying</td></tr>
              <tr><td><strong>Science</strong></td><td><code>T5xx</code></td><td>1 task · 1 embodiment</td><td>Apollo lunar module terminal landing, orbital station servicing, planetary excavation and sampling</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="featured-task-pages">Featured EmbodiVerse-100 Tasks</h2>
        <p>Select any featured task below (or in the left sidebar) to watch its simulation demonstration, inspect its interface contract, and copy its local launch command:</p>
        <div class="doc-card-grid">
          ${tasks
            .map(
              t => `
            <a class="doc-card" href="#task-${t.id}">
              <h4>${t.title} (<code>${t.id}</code>) →</h4>
              <p><strong>${t.robot}</strong> · ${t.domain || t.label}<br>${t.description}</p>
            </a>`
            )
            .join("")}
        </div>
      `
    },

    "domain-randomization": {
      group: "Simulation Tasks",
      title: "Disruption Shifts",
      subtitle: "Testing closed-loop physical adaptation across model absence, observation errors, execution errors, and combined shifts.",
      html: `
        <h2 id="perturbation-architecture">Three Orthogonal Disruption Dimensions</h2>
        <p>EmbodiVerse models real-world sensing, actuation, and modeling imperfections across three dimensions while preserving task goals and physical solvability:</p>
        <ul>
          <li><strong>Model Absence (<code>M</code>)</strong>: Removes embodiment URDF and mesh files so the agent must identify kinematics and control mappings through closed-loop interaction.</li>
          <li><strong>Observation Errors (<code>O</code>)</strong>: Applies blur or masking to RGB views, disables selected cameras, or injects scaling, bias, or noise into joint-state feedback.</li>
          <li><strong>Execution Errors (<code>E</code>)</strong>: Introduces command delays, locks selected joints, or constrains joint motion ranges.</li>
          <li><strong>Combined Disruptions</strong>: Pairs two dimensions simultaneously (<code>M+O</code>, <code>M+E</code>, <code>O+E</code>) to test compound adaptation.</li>
        </ul>

        <h2 id="local-lighting-control">Runtime Parameters in Local Packages</h2>
        <p>When launching local tasks through <code>console.py</code> or <code>LocalClient</code>, you can set random seeds and supported environmental parameters such as scene lighting scale:</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · Configure Seed &amp; Lighting via LocalClient</span><button type="button" class="copy-code-btn" data-copy="env.start(\n    task_id=&quot;E001-T201&quot;,\n    terms_sha256=lic[&quot;terms_sha256&quot;],\n    accept_data_license=True,\n    accept_nvidia_eula=True,\n    seed=42,\n    lighting_scale=0.8,\n)\nenv.set_lighting(1.2)">Copy</button></div>
          <pre><code>env.start(
    task_id="E001-T201",
    terms_sha256=lic["terms_sha256"],
    accept_data_license=True,
    accept_nvidia_eula=True,
    seed=42,
    lighting_scale=0.8,
)
env.set_lighting(1.2)</code></pre>
        </div>
      `
    },

    "parallel-environments": {
      group: "Simulation Tasks",
      title: "Multi-GPU & Verification",
      subtitle: "High-throughput GPU scheduling, isolated execution workspaces, and deterministic step-level physics verification.",
      html: `
        <h2 id="multi-gpu-scheduling">Multi-GPU Scheduling &amp; Runtime Isolation</h2>
        <p>EmbodiVerse runs isolated simulation sessions across multi-GPU hosts with zero cross-episode state leakage:</p>
        <ul>
          <li><strong>Least-Loaded GPU Selection</strong>: Evaluation workers inspect live utilization and free VRAM across available GPUs before assigning rendering and physics devices.</li>
          <li><strong>Isolated Session Workspaces</strong>: Every episode runs in an isolated temporary workspace (<code>0700</code>) that is cleaned automatically when the task stops or switches.</li>
          <li><strong>Step-Level Physics Verification</strong>: Goal completion, hold-duration checks, and safety limits are verified directly from internal simulation state after every control tick, accompanied by config SHA-256 receipts and rollout traces.</li>
        </ul>
      `
    },

    "common-issues": {
      group: "Common Issues",
      title: "Common Issues Overview",
      subtitle: "Troubleshooting local runtime setup, first-launch shader compilation, Blender 5.2.3 LTS, headless SSH, and official evaluation applications.",
      html: `
        <div class="doc-card-grid">
          <a class="doc-card" href="#installation-issues">
            <h4>Installation &amp; Runtime →</h4>
            <p>First-run shader compilation time, Blender 5.2.3 LTS setup, NVIDIA Vulkan/EGL libraries, disk capacity, and license acceptance.</p>
          </a>
          <a class="doc-card" href="#evaluation-issues">
            <h4>Local Runs &amp; Evaluation →</h4>
            <p>Headless SSH port forwarding, switching tasks and freeing VRAM, <code>LocalClient</code> connection checks, and submitting official applications.</p>
          </a>
        </div>
      `
    },

    "installation-issues": {
      group: "Common Issues",
      title: "Installation & Runtime Issues",
      subtitle: "Resolving common Ubuntu GPU runtime, Blender, and initialization issues.",
      html: `
        <h2 id="cold-start-time">1. First Launch Takes 5–13 Minutes to Reach READY</h2>
        <p><strong>Cause</strong>: On a fresh GPU host, NVIDIA Isaac Sim RTX and Newton compile GPU shaders and CUDA physics kernels during the first task start.</p>
        <p><strong>Fix</strong>: Allow the initial compilation to complete without terminating the process. Subsequent launches reuse the compiled shader cache and start significantly faster.</p>

        <h2 id="blender-setup">2. Blender 5.2.3 LTS Path for Blender-Rendered Tasks</h2>
        <p><strong>Fix</strong>: Run <code>sudo bash ./task_env/tooling/install_blender.sh</code> once before registering shards so portable Blender <code>5.2.3 LTS</code> is available at <code>/opt/blender</code>. If you already maintain Blender <code>5.2+</code> elsewhere, register with <code>sudo EMBODIVERSE_BLENDER=/path/to/blender python3 ./task_env/tooling/install_local.py</code>.</p>

        <h2 id="license-not-accepted">3. Start Request Rejected with LICENSE_NOT_ACCEPTED</h2>
        <p><strong>Cause &amp; Fix</strong>: EmbodiVerse requires explicit user consent to the asset terms and NVIDIA runtime EULA before starting a task. Run <code>python ./task_env/tooling/ev_client.py start --task E001-T201</code> and type <code>I AGREE</code> when prompted, or accept both boxes in <code>http://127.0.0.1:8878</code>.</p>

        <h2 id="disk-and-vram">4. Insufficient Disk Space or GPU VRAM</h2>
        <p><strong>Fix</strong>: Downloading all 100 <strong>EmbodiVerse-100</strong> shards requires <strong>&gt;= 150 GB</strong> free disk space. On smaller disks (&gt;= 45 GB free), download a single starter shard (<code>tasks/E001-T201.tar.gz</code>) or point <code>install_local.py</code> to a larger drive via <code>--install-root /data/embodiverse-task</code>. Each active RTX task requires at least <strong>12 GB free VRAM</strong>.</p>
      `
    },

    "evaluation-issues": {
      group: "Common Issues",
      title: "Local Runs & Evaluation FAQ",
      subtitle: "Troubleshooting LocalClient connections, headless SSH sessions, VRAM cleanup, and official evaluation requests.",
      html: `
        <h2 id="ssh-port-forwarding">1. Browser Console or LocalClient Over SSH</h2>
        <p><strong>Fix</strong>: Keep local and remote port numbers identical when tunneling over SSH (<code>ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@gpu-server</code>), because the loopback service validates the HTTP <code>Host</code> header. Closing the browser tab or stopping <code>console.py</code> does not stop an active GPU simulation — run <code>python ./task_env/tooling/ev_client.py stop</code> to free GPU VRAM.</p>

        <h2 id="hf-download-auth">2. Hugging Face Download Authentication</h2>
        <p><strong>Fix</strong>: Install <code>huggingface_hub</code> and run <code>hf auth login</code> once if your network or account requires authentication when pulling <code>MirroS-Lab/EmbodiVerse</code>.</p>

        <h2 id="official-eval-faq">3. Scheduling Official Leaderboard Evaluation</h2>
        <p><strong>Fix</strong>: Validate your agent or policy locally on <strong>EmbodiVerse-100</strong> first, then submit an application on <a href="./eval.html">Eval &amp; Contribute</a>. Never include private API keys in the public form — our team will reach out via your chosen contact channel to exchange credentials securely and schedule your official evaluation run.</p>
      `
    }
  };

  // Add individual documentation pages for each of the 8 featured EmbodiVerse-100 tasks
  tasks.forEach(t => {
    DOC_PAGES[`task-${t.id}`] = {
      group: "Simulation Tasks",
      title: `${t.title} (${t.id})`,
      subtitle: `${t.domain || t.label} · Embodiment: ${t.robot}`,
      html: `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="${t.poster}" src="${t.video}"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">${(t.domain || t.label).toUpperCase()}</p>
              <h3>${t.title}</h3>
              <p>${t.description}</p>
              <dl>
                <div><dt>Task ID</dt><dd>${t.id}</dd></div>
                <div><dt>Embodiment</dt><dd>${t.robot}</dd></div>
                <div><dt>Action Space</dt><dd>${t.dof || "Multi-DOF Control"}</dd></div>
                <div><dt>Cameras</dt><dd>${t.cameras || "640×480 RGB"}</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">Apply for Official Evaluation →</a>
            </div>
          </aside>
        </div>

        <h2 id="task-specification">Task Specification &amp; Contract</h2>
        <p><strong>Task Goal</strong>: ${t.description}</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr><th>Property</th><th>Contract Value</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Task Identifier</strong></td><td><code>${t.id}</code> (EmbodiVerse-100)</td></tr>
              <tr><td><strong>Application Domain</strong></td><td>${t.domain || t.label}</td></tr>
              <tr><td><strong>Robot Embodiment</strong></td><td>${t.robot}</td></tr>
              <tr><td><strong>Control Space</strong></td><td>${t.dof || "Joint Position / Velocity Targets"}</td></tr>
              <tr><td><strong>Public Camera Streams</strong></td><td>${t.cameras || "Public RGB Streams (640×480)"}</td></tr>
              <tr><td><strong>Disruption Hierarchy</strong></td><td><code>L1</code> (Nominal), <code>L2</code> (Single-Dimension <code>M / O / E</code>), <code>L3</code> (Combined)</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="launch-command">Run Locally (EmbodiVerse-100)</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · Launch ${t.id} &amp; Record Rollout Video</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task ${t.id}\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_${t.id}">Copy</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task ${t.id}
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_${t.id}</code></pre>
        </div>
      `
    };
  });

  const pageOrder = Object.keys(DOC_PAGES);
  const chinese = window.EMBODIVERSE_DOCS_ZH;
  let language = "en";
  let activePages = DOC_PAGES;

  const articleEl = document.getElementById("doc-article");
  const breadcrumbsEl = document.getElementById("doc-breadcrumbs");
  const tocEl = document.getElementById("doc-toc");
  const pagerEl = document.getElementById("doc-pager");
  const menuButton = document.getElementById("docs-menu-button");
  const docsTree = document.getElementById("docs-tree");

  function showContents(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    docsTree.classList.toggle("is-open", open);
  }

  menuButton.addEventListener("click", () => showContents(menuButton.getAttribute("aria-expanded") !== "true"));

  function bindCopyButtons() {
    articleEl.querySelectorAll(".copy-code-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy || "";
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = language === "zh" ? "已复制 ✓" : "Copied ✓";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch {
          // Ignore clipboard errors
        }
      });
    });
  }

  function renderDoc(slug, scrollToTop = true) {
    const key = activePages[slug] ? slug : "overview";
    const page = activePages[key];

    document.querySelectorAll(".sidebar-link").forEach(btn => {
      const selected = btn.dataset.doc === key;
      btn.classList.toggle("active", selected);
      if (selected) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    breadcrumbsEl.textContent = `${language === "zh" ? "文档" : "Docs"} / ${page.group} / ${page.title}`;
    articleEl.innerHTML = `<h1>${page.title}</h1><p class="doc-lead">${page.subtitle}</p>${page.html}`;
    document.title = `${page.title} · EmbodiVerse ${language === "zh" ? "文档" : "Docs"}`;
    bindCopyButtons();

    // Build Right TOC
    tocEl.replaceChildren();
    articleEl.querySelectorAll("h2[id]").forEach(h2 => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${key}`;
      a.textContent = h2.textContent;
      a.addEventListener("click", e => {
        e.preventDefault();
        h2.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.append(a);
      tocEl.append(li);
    });

    // Build Prev / Next Pager
    pagerEl.replaceChildren();
    const idx = pageOrder.indexOf(key);
    const prevKey = idx > 0 ? pageOrder[idx - 1] : null;
    const nextKey = idx < pageOrder.length - 1 ? pageOrder[idx + 1] : null;

    if (prevKey) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "pager-btn prev";
      prevBtn.innerHTML = `<span>${language === "zh" ? "← 上一页" : "← Previous"}</span><strong>${activePages[prevKey].title}</strong>`;
      prevBtn.addEventListener("click", () => {
        location.hash = prevKey;
      });
      pagerEl.append(prevBtn);
    } else {
      pagerEl.append(document.createElement("div"));
    }

    if (nextKey) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "pager-btn next";
      nextBtn.innerHTML = `<span>${language === "zh" ? "下一页 →" : "Next →"}</span><strong>${activePages[nextKey].title}</strong>`;
      nextBtn.addEventListener("click", () => {
        location.hash = nextKey;
      });
      pagerEl.append(nextBtn);
    }

    if (scrollToTop) window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.querySelectorAll(".sidebar-link").forEach(btn => {
    btn.addEventListener("click", () => {
      showContents(false);
      location.hash = btn.dataset.doc;
    });
  });

  window.addEventListener("hashchange", () => {
    const h = location.hash.replace(/^#/, "");
    if (activePages[h]) renderDoc(h);
  });

  // Search modal (Cmd+K / Ctrl+K)
  const searchButton = document.getElementById("open-search-btn");
  const searchModal = document.getElementById("search-modal");
  const searchInput = document.getElementById("doc-search-input");
  const searchResults = document.getElementById("doc-search-results");
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);
  document.getElementById("search-shortcut-kbd").textContent = isApple ? "⌘K" : "Ctrl K";

  function closeSearch() {
    searchModal.hidden = true;
    searchButton.focus();
  }

  function renderSearchHits(q) {
    const query = (q || "").toLowerCase().trim();
    searchResults.replaceChildren();
    pageOrder
      .filter(k => {
        if (!query) return true;
        const p = activePages[k];
        const en = DOC_PAGES[k];
        return `${p.title} ${p.subtitle} ${p.html} ${en.title} ${en.subtitle}`.toLowerCase().includes(query);
      })
      .slice(0, 10)
      .forEach(k => {
        const p = activePages[k];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-hit";
        btn.innerHTML = `<strong>${p.group} · ${p.title}</strong><span>${p.subtitle}</span>`;
        btn.addEventListener("click", () => {
          closeSearch();
          location.hash = k;
        });
        searchResults.append(btn);
      });
  }

  function openSearch() {
    searchModal.hidden = false;
    searchInput.value = "";
    renderSearchHits("");
    searchInput.focus();
  }

  searchButton.addEventListener("click", openSearch);
  document.getElementById("close-search-btn").addEventListener("click", closeSearch);
  searchModal.addEventListener("click", e => {
    if (e.target === searchModal) closeSearch();
  });
  searchInput.addEventListener("input", () => renderSearchHits(searchInput.value));
  window.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && !searchModal.hidden) {
      closeSearch();
    }
  });

  // Keep the original shell text so repeated language switches are reversible.
  const shellNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const original = node.textContent;
    const translated = chinese?.ui[original.trim()];
    if (translated) shellNodes.push({ node, original, translated });
  }
  const languageButtons = document.querySelectorAll("[data-doc-language]");

  function changeLanguage(nextLanguage) {
    const anchor = [...articleEl.querySelectorAll("h2[id]")].reverse()
      .find(heading => heading.getBoundingClientRect().top <= 132);
    const anchorOffset = anchor?.getBoundingClientRect().top;
    const previousScroll = window.scrollY;
    language = nextLanguage === "zh" && chinese ? "zh" : "en";
    activePages = language === "zh" ? chinese.pages : DOC_PAGES;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    for (const { node, original, translated } of shellNodes) {
      node.textContent = language === "zh" ? original.replace(original.trim(), translated) : original;
    }
    languageButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.docLanguage === language));
    });
    searchInput.placeholder = language === "zh" ? "搜索指南、SDK 方法与任务" : "Search guides, SDK methods, and tasks";
    searchInput.setAttribute("aria-label", language === "zh" ? "搜索文档" : "Search documentation");
    searchButton.setAttribute("aria-label", language === "zh" ? "搜索文档" : "Search documentation");
    docsTree.setAttribute("aria-label", language === "zh" ? "文档导航" : "Documentation navigation");
    document.querySelector(".docs-toc").setAttribute("aria-label", language === "zh" ? "本页内容" : "On this page");
    pagerEl.setAttribute("aria-label", language === "zh" ? "文档分页" : "Pagination");
    document.querySelector(".search-dialog").setAttribute("aria-label", language === "zh" ? "搜索文档" : "Search documentation");
    document.getElementById("close-search-btn").setAttribute("aria-label", language === "zh" ? "关闭搜索" : "Close search");
    const slug = location.hash.replace(/^#/, "");
    renderDoc(activePages[slug] ? slug : "overview", false);
    if (!searchModal.hidden) renderSearchHits(searchInput.value);
    if (anchor) {
      const translatedAnchor = articleEl.querySelector(`[id="${anchor.id}"]`);
      if (translatedAnchor) {
        window.scrollTo({ top: window.scrollY + translatedAnchor.getBoundingClientRect().top - anchorOffset, behavior: "instant" });
      }
    } else {
      window.scrollTo({ top: previousScroll, behavior: "instant" });
    }
  }

  languageButtons.forEach(button => {
    button.addEventListener("click", () => changeLanguage(button.dataset.docLanguage));
  });
  // Language switches last only for this visit. Every entry starts in English.
  try { localStorage.removeItem("embodiverse-doc-language"); } catch {}
  const entryUrl = new URL(location.href);
  if (entryUrl.searchParams.has("lang")) {
    entryUrl.searchParams.delete("lang");
    history.replaceState(null, "", entryUrl);
  }
  changeLanguage("en");
  window.addEventListener("pageshow", event => {
    if (event.persisted) changeLanguage("en");
  });
})();
