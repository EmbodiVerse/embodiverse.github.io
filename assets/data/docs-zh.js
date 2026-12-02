"use strict";
window.EMBODIVERSE_DOCS_ZH = {
  "pages": {
    "overview": {
      "group": "概览",
      "title": "EmbodiVerse",
      "subtitle": "面向开放世界本体的通用物理智能基准",
      "html": `
        <h2 id="overview-of-embodiverse">EmbodiVerse 概览</h2>
        <p>现有物理 AI 基准大多集中在少数机器人平台与活动类型上。<strong>EmbodiVerse</strong> 是首个聚焦开放世界本体与任务场景的大规模基准，包含 <strong>1,000 个任务、覆盖 143 个本体</strong>。所有任务均源自真实世界场景，并通过完整的 real-to-sim 流程构建，物理仿真基于 <strong>Newton</strong>，渲染基于 <strong>NVIDIA Isaac Sim</strong>。在理想工况之外，EmbodiVerse 还引入了实际部署中会遇到的扰动，评估智能体在本体配置信息缺失、传感器故障与执行器故障下的适应能力。</p>
        <p>我们面向社区开源 <strong>EmbodiVerse-100</strong>，这是一个包含 <strong>100 个任务、覆盖 100 个本体</strong>的紧凑任务集，托管于 <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener">Hugging Face（<code>MirroS-Lab/EmbodiVerse</code>）</a>，配套轻量 Python SDK 与部署指南托管于 <a href="https://github.com/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener"><code>MirroS-Lab/EmbodiVerse</code></a>。VLM/LLM 智能体、VLA、世界动作模型（WAM）以及 RL/IL 策略均通过统一的 <code>describe → observe → act</code> 接口接入，并支持步级物理判定与轨迹视频录制。</p>

        <h2 id="capability-dimensions">核心特性</h2>
        <div class="doc-card-grid">
          <div class="doc-card">
            <h4>开放世界覆盖</h4>
            <p>1,000 个任务覆盖 143 个本体，从科研机械臂、灵巧手与人形机器人，到塔式起重机、作物采收机、手术系统以及水下与在轨机器人，涵盖多样的形态、传感与控制方式和作业环境。</p>
          </div>
          <div class="doc-card">
            <h4>真实世界还原</h4>
            <p>每个任务都源自真实的生产作业，并置于还原本体作业环境的写实场景中，经过物理保真度与任务可行性验证。</p>
          </div>
          <div class="doc-card">
            <h4>扰动测试</h4>
            <p>本体扰动会屏蔽模型文件、降低传感器反馈质量或改变指令执行效果，可单独或成对施加，任务目标保持不变，用于评估在线适应能力。</p>
          </div>
          <div class="doc-card">
            <h4>统一接口与 Harness</h4>
            <p>统一的观测—动作接口与隔离代码沙箱支持直接控制、代码控制与策略控制，并支持评测运行在 Claude Code、Codex CLI 等 harness 中的智能体。</p>
          </div>
        </div>

        <h2 id="citations">引用</h2>
        <p>如果您的研究使用了 EmbodiVerse、EmbodiVerse-100 任务包或排行榜结果，请引用：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>BibTeX · EmbodiVerse 基准</span><button type="button" class="copy-code-btn" data-copy="@article{mirros2026embodiverse,\n  title   = {{EmbodiVerse}: Benchmarking General Physical Intelligence for Open-World Embodiments},\n  author  = {EmbodiVerse Team},\n  journal = {arXiv preprint arXiv:2612.xxxxx},\n  year    = {2026}\n}">复制</button></div>
          <pre><code>@article{mirros2026embodiverse,
  title   = {{EmbodiVerse}: Benchmarking General Physical Intelligence for Open-World Embodiments},
  author  = {EmbodiVerse Team},
  journal = {arXiv preprint arXiv:2612.xxxxx},
  year    = {2026}
}</code></pre>
        </div>

        <h2 id="future-extensions">核心仿真能力</h2>
        <div class="doc-card-grid">
          <div class="doc-card">
            <h4>多物理场耦合</h4>
            <p>Newton 物理引擎与 Isaac Sim RTX 渲染协同，覆盖刚体、铰接机构、线缆、流体、织物与颗粒物交互。</p>
          </div>
          <div class="doc-card">
            <h4>全身与灵巧操作</h4>
            <p>涵盖平行夹爪臂、多指灵巧手、轮式移动操作平台、四足、六足与全尺寸人形机器人。</p>
          </div>
          <div class="doc-card">
            <h4>野外与重型机械</h4>
            <p>起重机、挖掘机、飞机牵引车、林业集材机与建筑施工机器人，在真实接触与载荷动力学下执行任务。</p>
          </div>
          <div class="doc-card">
            <h4>极端环境平台</h4>
            <p>轨道自由飞行器、登月舱、水下 ROV 与旋翼机，支持浮力、阻力、推进器与变重力环境建模。</p>
          </div>
        </div>
      `
    },

    "usage-overview": {
      "group": "快速开始与使用",
      "title": "通过 AI 编程智能体快速部署",
      "subtitle": "借助 AI 编程智能体，在 Ubuntu + NVIDIA RTX GPU 上本地运行 EmbodiVerse-100 的快速部署指南。",
      "html": `
        <h2 id="ai-agent-quickstart">1. 使用 AI 编程智能体部署</h2>
        <p>在 Ubuntu + NVIDIA RTX GPU 机器上克隆官方发布代码仓：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 克隆官方发布代码仓</span><button type="button" class="copy-code-btn" data-copy="git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client && cd embodiverse-client">复制</button></div>
          <pre><code>git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client && cd embodiverse-client</code></pre>
        </div>
        <p>我们推荐通过编程智能体进行安装。在 <code>embodiverse-client</code> 目录内启动您的编程智能体（<strong>Claude Code</strong>、<strong>Codex</strong>、<strong>Gemini CLI</strong>、<strong>Cursor</strong> 或 <strong>Antigravity</strong>），输入下面一句话调用内置部署技能（<code>skills/embodiverse-quickstart/SKILL.md</code>）：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>prompt · 自动完成安装与首次 GPU 评测</span><button type="button" class="copy-code-btn" data-copy="Follow skills/embodiverse-quickstart/SKILL.md to set up EmbodiVerse and run a live GPU rollout.">复制</button></div>
          <pre><code>Follow \`skills/embodiverse-quickstart/SKILL.md\` to set up EmbodiVerse and run a live GPU rollout.</code></pre>
        </div>
        <p>该技能会自动检查 GPU、驱动与磁盘空间，安装 <code>embodiverse-client</code>、运行 5 秒 CPU 协议检查、从 Hugging Face 下载 <strong>EmbodiVerse-100</strong>、配置 Isaac Sim + Newton + Blender 5.2.3 LTS 运行时，并在 GPU 上启动 <code>E001-T201</code> 录制对应的 <code>rollout.mp4</code>。</p>

        <h2 id="workflow-overview">2. 本地评测与官方评测</h2>
        <p>除了本地评测，您也可以在完成申请后参加官方评测。官方评测将对完整的 EmbodiVerse 基准进行评估：</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr><th>类型</th><th>任务集</th><th>运行环境</th><th>用途</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>本地评测</strong></td><td><strong>EmbodiVerse-100</strong>（100 个任务，覆盖 100 个本体）</td><td>您的 Ubuntu + NVIDIA RTX GPU 机器</td><td>安装 SDK、通过本地客户端接入智能体或策略、调试运行过程并录制视频</td></tr>
              <tr><td><strong>官方评测</strong></td><td><strong>完整 EmbodiVerse 基准</strong></td><td>MirroS 官方 GPU 评测集群</td><td>支持 Model API、Policy SDK 或 Docker/Checkpoint 赛道，统一评测并进入官方排行榜</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="next-steps">3. 手动分步文档</h2>
        <div class="doc-card-grid">
          <a class="doc-card" href="#install-and-download">
            <h4>1. 安装与下载 →</h4>
            <p>安装 <code>embodiverse-client</code>、运行 CPU 模拟检查、下载 EmbodiVerse-100 分片并配置 Isaac Sim + Newton + Blender 5.2.3 LTS。</p>
          </a>
          <a class="doc-card" href="#running-tasks">
            <h4>2. 启动任务与录屏 →</h4>
            <p>通过 <code>ev_client.py</code> 或浏览器控制台启动任意已安装任务、保存 <code>rollout.mp4</code>，以及远程 SSH 转发。</p>
          </a>
          <a class="doc-card" href="#sdk-interface">
            <h4>3. Python SDK（LocalClient） →</h4>
            <p>通过统一的 <code>describe → observe → act</code> 闭环接口接入 VLM/LLM、VLA、WAM 或 RL/IL 策略。</p>
          </a>
          <a class="doc-card" href="#submission">
            <h4>4. 官方评测与登榜 →</h4>
            <p>在评测申请页提交表单，预约官方统一评测并发布至排行榜。</p>
          </a>
        </div>
      `
    },

    "install-and-download": {
      "group": "快速开始与使用",
      "title": "手动部署",
      "subtitle": "手动部署指南，包括环境依赖、SDK 安装、从 Hugging Face 下载 EmbodiVerse-100，以及一次性配置 Isaac Sim + Newton + Blender 5.2.3 LTS 运行时。",
      "html": `
        <h2 id="prerequisites">1. 硬件与系统要求</h2>
        <ul>
          <li><strong>系统与架构</strong>：<strong>Ubuntu 22.04 LTS 或 24.04 LTS</strong>（<code>x86_64</code>，<code>GLIBC &gt;= 2.35</code>），使用具备 <code>sudo</code> 权限的普通非 root 用户。</li>
          <li><strong>GPU 与驱动</strong>：<strong>NVIDIA RTX GPU</strong>（可用显存 <strong>&gt;= 12 GB</strong>，推荐 16–24+ GB），NVIDIA Linux 驱动 <code>535.129+</code>（推荐 <code>550+</code>），支持 CUDA、Vulkan 与无头 EGL。</li>
          <li><strong>磁盘空间</strong>：完整下载 <strong>EmbodiVerse-100</strong> 需 <strong>&gt;= 150 GB</strong> 可用空间（运行时约 28 GB + 100 个任务分片约 90 GB + 首次 RTX 着色器缓存；仅下载单个示例任务需 <strong>&gt;= 45 GB</strong>）。</li>
          <li><strong>Python 环境</strong>：推荐使用单个 <strong>Python 3.12</strong> Conda 环境同时安装 SDK 与仿真轮子（<code>cp312</code>）。若模型依赖 Python <code>3.10</code> 或 <code>3.11</code>，可在模型环境中安装 <code>embodiverse-client</code>，仿真运行时单独使用 Python <code>3.12</code> 环境。</li>
        </ul>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 安装系统依赖库</span><button type="button" class="copy-code-btn" data-copy="sudo apt-get update && sudo apt-get install -y \\\n  git curl ca-certificates xz-utils acl ffmpeg \\\n  libvulkan1 vulkan-tools libegl1 libgl1 libglu1-mesa \\\n  libgomp1 libatomic1 libx11-6 libxext6 libxi6 libxfixes3 libxrender1 libxkbcommon0 \\\n  libxrandr2 libxcursor1 libxxf86vm1 libsm6 libice6 \\\n  python3 python3-venv">复制</button></div>
          <pre><code>sudo apt-get update && sudo apt-get install -y \\
  git curl ca-certificates xz-utils acl ffmpeg \\
  libvulkan1 vulkan-tools libegl1 libgl1 libglu1-mesa \\
  libgomp1 libatomic1 libx11-6 libxext6 libxi6 libxfixes3 libxrender1 libxkbcommon0 \\
  libxrandr2 libxcursor1 libxxf86vm1 libsm6 libice6 \\
  python3 python3-venv</code></pre>
        </div>

        <h2 id="install-client-sdk">2. 安装 <code>embodiverse-client</code> 并运行 5 秒模拟检查</h2>
        <p>克隆官方发布代码仓，安装轻量客户端 SDK 与 <code>huggingface_hub</code>，并运行无需 GPU 的协议检查：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 安装 SDK（Conda Python 3.12）并验证协议</span><button type="button" class="copy-code-btn" data-copy="git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client\ncd embodiverse-client\n\nconda create -n embodiverse python=3.12 -y\nconda activate embodiverse\npip install -U pip\npip install . huggingface_hub\n\n# 5 秒纯 CPU 协议与视频编码检查\npython examples/minimal_example.py --mock">复制</button></div>
          <pre><code>git clone https://github.com/MirroS-Lab/EmbodiVerse.git embodiverse-client
cd embodiverse-client

conda create -n embodiverse python=3.12 -y
conda activate embodiverse
pip install -U pip
pip install . huggingface_hub

# 5 秒纯 CPU 协议与视频编码检查
python examples/minimal_example.py --mock</code></pre>
        </div>
        <p>运行后会在 <code>minimal_out/</code> 中生成示例任务 <code>E001-T201</code> 的 <code>rollout.mp4</code>、逐帧图像 <code>frames/</code>、<code>description.json</code> 和 <code>rollout_summary.json</code>。</p>

        <h2 id="download-task-package">3. 从 Hugging Face 下载 EmbodiVerse-100</h2>
        <p>EmbodiVerse-100 在 <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener"><code>MirroS-Lab/EmbodiVerse</code></a> 上采用<strong>共享核心包 + 单任务分片</strong>布局（<code>embodiverse-core.tar.gz</code> + <code>tasks/&lt;TaskID&gt;.tar.gz</code>），支持全量下载或按需下载单个任务：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 下载全部 100 个任务（默认）并解压核心包</span><button type="button" class="copy-code-btn" data-copy="# 如提示鉴权请先执行 hf auth login\nhf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env\ntar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env">复制</button></div>
          <pre><code># 如提示鉴权请先执行 hf auth login
hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env
tar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env</code></pre>
        </div>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 可选：仅下载单个入门任务（E001-T201）</span><button type="button" class="copy-code-btn" data-copy="hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env \\\n  manifest.json embodiverse-core.tar.gz tasks/E001-T201.tar.gz\ntar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env">复制</button></div>
          <pre><code>hf download MirroS-Lab/EmbodiVerse --repo-type dataset --local-dir ./task_env \\
  manifest.json embodiverse-core.tar.gz tasks/E001-T201.tar.gz
tar -xzf ./task_env/embodiverse-core.tar.gz -C ./task_env</code></pre>
        </div>

        <h2 id="install-runtime">4. 安装 Isaac Sim + Newton + Blender 5.2.3 LTS 并注册任务</h2>
        <p>所有 Isaac Sim 与 Newton 依赖均以锁定版本的 Python <code>3.12</code> wheel 直接通过 <code>uv pip</code> 安装，随后安装便携版 <strong>Blender 5.2.3 LTS</strong>（<code>/opt/blender</code>），无需安装 Omniverse Launcher。</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 方式 A：安装到当前 Conda 环境（推荐）</span><button type="button" class="copy-code-btn" data-copy="pip install uv==0.13.0\nuv pip install --python &quot;$CONDA_PREFIX/bin/python&quot; \\\n  --default-index https://pypi.org/simple \\\n  --index https://pypi.nvidia.com \\\n  --index-strategy unsafe-best-match \\\n  -r ./task_env/requirements/task-runtime.txt\n\n# 安装便携版 Blender 5.2.3 LTS 至 /opt/blender\nsudo bash ./task_env/tooling/install_blender.sh\n\n# 注册已下载任务分片并启动本地服务\nsudo python3 ./task_env/tooling/install_local.py">复制</button></div>
          <pre><code>pip install uv==0.13.0
uv pip install --python "$CONDA_PREFIX/bin/python" \\
  --default-index https://pypi.org/simple \\
  --index https://pypi.nvidia.com \\
  --index-strategy unsafe-best-match \\
  -r ./task_env/requirements/task-runtime.txt

# 安装便携版 Blender 5.2.3 LTS 至 /opt/blender
sudo bash ./task_env/tooling/install_blender.sh

# 注册已下载任务分片并启动本地服务
sudo python3 ./task_env/tooling/install_local.py</code></pre>
        </div>
        <div class="doc-callout">
          <strong class="callout-title">无 Conda 独立安装与自定义磁盘</strong>
          <p>不使用 Conda 时可直接执行 <code>sudo bash ./task_env/tooling/install_runtime.sh</code>（自动安装独立 Python 3.12 运行时至 <code>/opt/embodiverse-runtime</code> 及 Blender 5.2.3 LTS 至 <code>/opt/blender</code>），再执行 <code>sudo python3 ./task_env/tooling/install_local.py</code>。根分区空间不足时可传入 <code>--install-root /data/embodiverse-task</code>，独立仿真 Conda 环境可传入 <code>--runtime "$HOME/miniconda3/envs/embodiverse-sim"</code>。</p>
        </div>
      `
    },

    "running-tasks": {
      "group": "快速开始与使用",
      "title": "启动任务与录屏",
      "subtitle": "通过命令行或本地浏览器控制台启动 EmbodiVerse-100 任务、录制 MP4 视频以及在远程无头 GPU 服务器上使用。",
      "html": `
        <h2 id="launch-gpu-task">1. 在 GPU 上启动任务</h2>
        <p>注册完成后会自动生成 <code>~/.embodiverse/connection.json</code>。可通过终端命令行或本地浏览器控制台启动任务；首次启动时需明确确认接受 EmbodiVerse 资产条款与 NVIDIA 运行时条款。</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 通过命令行启动（ev_client.py）</span><button type="button" class="copy-code-btn" data-copy="# 查看本地已安装的全部任务编号\npython ./task_env/tooling/ev_client.py tasks\n\n# 启动入门任务 E001-T201 并等待 READY（首次提示时输入 I AGREE）\npython ./task_env/tooling/ev_client.py start --task E001-T201">复制</button></div>
          <pre><code># 查看本地已安装的全部任务编号
python ./task_env/tooling/ev_client.py tasks

# 启动入门任务 E001-T201 并等待 READY（首次提示时输入 I AGREE）
python ./task_env/tooling/ev_client.py start --task E001-T201</code></pre>
        </div>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 或启动本地浏览器控制台（8878 端口）</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/console.py --port 8878">复制</button></div>
          <pre><code>python ./task_env/tooling/console.py --port 8878</code></pre>
        </div>
        <p>打开 <code>http://127.0.0.1:8878</code>，即可在下拉菜单中选择任意已安装任务、配置随机种子或光照、查看实时 RGB 摄像头画面并一键启停。</p>

        <h2 id="record-video">2. 运行闭环控制并保存 <code>rollout.mp4</code></h2>
        <p>任务状态显示 <strong>READY</strong> 后，运行示例脚本执行闭环控制并自动编码 H.264 视频：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 运行 15 步并导出渲染视频</span><button type="button" class="copy-code-btn" data-copy="python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_out\n\n# 可选：指定录制某路公开摄像头\npython examples/minimal_example.py --steps 15 --camera camera_0 --fps 5 --out ./gpu_eval_cam0">复制</button></div>
          <pre><code>python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_out

# 可选：指定录制某路公开摄像头
python examples/minimal_example.py --steps 15 --camera camera_0 --fps 5 --out ./gpu_eval_cam0</code></pre>
        </div>
        <ul>
          <li><code>./gpu_eval_out/rollout.mp4</code> — 由每步相机帧自动合成的 H.264（<code>yuv420p</code>）视频。</li>
          <li><code>./gpu_eval_out/frames/frame_0000.png …</code> — 初始观测及每次 <code>act()</code> 后的逐帧 RGB PNG 图像。</li>
          <li><code>./gpu_eval_out/description.json</code> 与 <code>rollout_summary.json</code> — 任务指令、摄像头列表、动作通道范围和回合摘要。</li>
        </ul>

        <h2 id="switch-stop">3. 切换任务与释放显存</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 切换到其他 EmbodiVerse-100 任务并停止服务</span><button type="button" class="copy-code-btn" data-copy="# 切换任务会自动停止上一个会话并清理临时目录\npython ./task_env/tooling/ev_client.py start --task E086-T301\npython examples/minimal_example.py --steps 15 --out ./gpu_eval_E086\n\n# 结束后停止 GPU 仿真并释放显存\npython ./task_env/tooling/ev_client.py stop">复制</button></div>
          <pre><code># 切换任务会自动停止上一个会话并清理临时目录
python ./task_env/tooling/ev_client.py start --task E086-T301
python examples/minimal_example.py --steps 15 --out ./gpu_eval_E086

# 结束后停止 GPU 仿真并释放显存
python ./task_env/tooling/ev_client.py stop</code></pre>
        </div>

        <h2 id="headless-ssh">4. 远程无头 GPU 服务器与 SSH 端口转发</h2>
        <p>在远程 Linux RTX 服务器上运行时，可通过 SSH 转发 <code>8878</code> 端口到本地浏览器（两端端口号须保持一致）：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 通过 SSH 转发本地控制台</span><button type="button" class="copy-code-btn" data-copy="ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@YOUR_GPU_SERVER">复制</button></div>
          <pre><code>ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@YOUR_GPU_SERVER</code></pre>
        </div>
        <p>如果希望策略代码运行在本地工作站、仿真运行在远程 GPU 服务器，将远程的 <code>~/.embodiverse/connection.json</code> 拷贝至本地（<code>chmod 600</code>），并按其 <code>endpoint</code> 中的端口建立相同端口的 SSH 隧道即可。</p>
      `
    },

    "sdk-interface": {
      "group": "快速开始与使用",
      "title": "Python SDK（LocalClient）",
      "subtitle": "零仿真依赖的纯标准库 Python 接口，统一对接 VLM/LLM 智能体、VLA、WAM 与 RL/IL 策略。",
      "html": `
        <h2 id="python-sdk-usage">1. 核心策略闭环（<code>LocalClient</code>）</h2>
        <p><code>embodiverse-client</code> 仅依赖 Python 标准库（Python 3.10–3.12），通过 <code>127.0.0.1</code> HTTP/JSON 与本地任务服务通信。<code>LocalClient.from_connection()</code> 会自动加载 <code>~/.embodiverse/connection.json</code>：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · LocalClient 闭环交互示例</span><button type="button" class="copy-code-btn" data-copy="from pathlib import Path\nfrom embodiverse_client import LocalClient\n\nenv = LocalClient.from_connection()  # 自动加载 ~/.embodiverse/connection.json\n\n# 1. 查看本地已安装任务与服务状态\nprint(env.tasks())\nprint(env.status())\n\n# 2. 获取任务指令、控制周期、通道范围与摄像头列表\nspec = env.describe()\n\n# 3. 读取当前关节/传感器观测与主摄像头 RGB 图像\nobs = env.observe()\nPath(&quot;camera_0.png&quot;).write_bytes(env.image())\n\n# 4. 在标准条件下读取公开机器人 URDF 与网格文件\nfor rel_path in env.model_files().get(&quot;files&quot;, []):\n    raw_bytes = env.read_model(rel_path)\n\n# 5. 发送控制目标并推进 steps 个控制步（省略的通道保持当前目标）\nobs = env.act(\n    {&quot;targets&quot;: {&quot;control_0&quot;: 0.0}},\n    steps=10,\n    reasoning=&quot;保持当前姿态并观察初始场景&quot;,\n)\n\n# 6. 可选：显式放弃当前回合\nif False:\n    env.give_up(reason=&quot;目标超出工作空间&quot;)">复制</button></div>
          <pre><code>from pathlib import Path
from embodiverse_client import LocalClient

env = LocalClient.from_connection()  # 自动加载 ~/.embodiverse/connection.json

# 1. 查看本地已安装任务与服务状态
print(env.tasks())
print(env.status())

# 2. 获取任务指令、控制周期、通道范围与摄像头列表
spec = env.describe()

# 3. 读取当前关节/传感器观测与主摄像头 RGB 图像
obs = env.observe()
Path("camera_0.png").write_bytes(env.image())

# 4. 在标准条件下读取公开机器人 URDF 与网格文件
for rel_path in env.model_files().get("files", []):
    raw_bytes = env.read_model(rel_path)

# 5. 发送控制目标并推进 steps 个控制步（省略的通道保持当前目标）
obs = env.act(
    {"targets": {"control_0": 0.0}},
    steps=10,
    reasoning="保持当前姿态并观察初始场景",
)

# 6. 可选：显式放弃当前回合
if False:
    env.give_up(reason="目标超出工作空间")</code></pre>
        </div>

        <h2 id="action-observation-contract">2. 动作、观测与判定契约</h2>
        <ul>
          <li><strong>匿名控制通道</strong>：在 <code>spec["task"]["action"]["channels"]</code> 中以 <code>control_0</code>、<code>control_1</code> 等形式给出，包含类型、单位、范围和一行功能说明。连续通道接受 <code>[lower, upper]</code> 内的有限浮点数，离散开关通道仅接受 <code>allowed_values</code>（如 <code>[0, 1]</code>）。</li>
          <li><strong>多摄像头 RGB 观测</strong>：<code>env.image()</code> 返回主摄像头 PNG 字节流，<code>env.image(camera="&lt;camera_id&gt;")</code> 获取 <code>spec["task"]["cameras"]</code> 中的指定视角。</li>
          <li><strong>步级物理判定</strong>：仿真器在每个控制步后自动校验目标与安全约束。无需手动声明成功——当目标达成、触发不可逆违规或仿真时限耗尽时，<code>obs["terminated"]</code> 会自动变为 <code>True</code>。</li>
        </ul>

        <h2 id="custom-video-loop">3. 在自定义策略中录制视频</h2>
        <p>可直接复用 <code>examples/minimal_example.py</code> 中的 <code>encode_mp4_from_frames</code>，将逐帧保存的 PNG 图像编码为 <code>rollout.mp4</code>：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · 保存逐帧图像并合成 MP4</span><button type="button" class="copy-code-btn" data-copy="from pathlib import Path\nfrom embodiverse_client import LocalClient\nfrom examples.minimal_example import encode_mp4_from_frames\n\nout_dir = Path(&quot;./custom_rollout&quot;)\nframes_dir = out_dir / &quot;frames&quot;\nframes_dir.mkdir(parents=True, exist_ok=True)\n\nenv = LocalClient.from_connection()\nspec = env.describe()\nobs = env.observe()\n\nstep_idx = 0\n(frames_dir / f&quot;frame_{step_idx:04d}.png&quot;).write_bytes(env.image())\n\nwhile not obs.get(&quot;terminated&quot;, False) and step_idx &lt; 30:\n    action = {&quot;targets&quot;: {}}  # 填入模型或策略输出的通道目标\n    obs = env.act(action, steps=10, reasoning=&quot;向目标推进&quot;)\n    step_idx += 1\n    (frames_dir / f&quot;frame_{step_idx:04d}.png&quot;).write_bytes(env.image())\n\nencode_mp4_from_frames(frames_dir, out_dir / &quot;rollout.mp4&quot;, fps=15)">复制</button></div>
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
    action = {"targets": {}}  # 填入模型或策略输出的通道目标
    obs = env.act(action, steps=10, reasoning="向目标推进")
    step_idx += 1
    (frames_dir / f"frame_{step_idx:04d}.png").write_bytes(env.image())

encode_mp4_from_frames(frames_dir, out_dir / "rollout.mp4", fps=15)</code></pre>
        </div>

        <h2 id="reference-templates">4. 参考模板与单元测试</h2>
        <ul>
          <li><code>examples/minimal_example.py</code> — 端到端闭环运行脚本，支持 <code>--mock</code> CPU 验证、GPU 实时运行与 <code>rollout.mp4</code> 导出。</li>
          <li><code>examples/random_policy.py</code> — 遵守连续边界与离散 <code>allowed_values</code> 的随机基线策略 <code>BoundedRandomPolicy</code>。</li>
          <li><code>examples/policy.py</code> — 实现 <code>reset(description)</code> 与 <code>act(observation)</code> 的最小有状态策略模板。</li>
        </ul>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 运行 SDK 单元与协议测试</span><button type="button" class="copy-code-btn" data-copy="python -m pip install pytest\npython -m pytest -q tests">复制</button></div>
          <pre><code>python -m pip install pytest
python -m pytest -q tests</code></pre>
        </div>
      `
    },

    "configurations": {
      "group": "快速开始与使用",
      "title": "配置",
      "subtitle": "统一物理单位、摄像头约定，以及 EmbodiVerse-Disruptions 集合中的扰动条件。",
      "html": `
        <h2 id="physical-conventions">1. 坐标系与物理单位</h2>
        <ul>
          <li><strong>世界坐标与单位</strong>：米（<code>m</code>）、千克（<code>kg</code>）、秒（<code>s</code>），采用 <strong>Z 轴向上</strong> 的右手世界坐标系。</li>
          <li><strong>控制通道类型</strong>：位置目标（<code>rad</code> / <code>m</code>）、速度目标（<code>rad/s</code> / <code>m/s</code>）、离散工具开关（<code>0 / 1</code>）以及推进器/发动机指令（<code>N</code> 或占空比 <code>[0, 1]</code>）。</li>
          <li><strong>公开摄像头</strong>：依次命名为 <code>camera_0</code>、<code>camera_1</code> 等，分辨率为 <strong>640×480 RGB</strong>（声明支持深度的任务同时提供深度）。评审视角（<code>overview</code>、<code>taskview</code>）不暴露给智能体。</li>
        </ul>

        <h2 id="disruption-conditions">2. EmbodiVerse-Disruptions 集合的评测条件</h2>
        <p>EmbodiVerse 围绕<strong>三个扰动维度</strong>——<strong>模型文件缺失（<code>M</code>）</strong>、<strong>观测误差（<code>O</code>）</strong>与<strong>执行误差（<code>E</code>）</strong>——评估物理适应能力。我们将评测条件划分为 <strong>3 个等级</strong>，分别为标准条件（Nominal）、单维度扰动（Single-dimension）和组合扰动（Combined）。扰动参数在回合全程固定且对智能体隐藏，任务目标与成功判定标准保持不变：</p>
        <div class="doc-table-wrap">
          <table class="doc-table" style="table-layout: fixed;">
            <colgroup>
              <col style="width: 25%;">
              <col style="width: 25%;">
              <col style="width: 50%;">
            </colgroup>
            <thead>
              <tr><th>等级</th><th>维度</th><th>条件说明</th></tr>
            </thead>
            <tbody>
              <tr><td><code>标准</code></td><td><strong>标准条件（Nominal）</strong></td><td>提供完整本体模型文件（URDF 与网格）、清晰视觉与本体感知反馈以及正常执行响应</td></tr>
              <tr><td><code>单维度（M）</code></td><td><strong>模型缺失（Model Absence）</strong></td><td>不向智能体提供 URDF 与网格文件，须通过交互在线辨识本体构型与运动学关系</td></tr>
              <tr><td><code>单维度（O）</code></td><td><strong>观测误差（Observation Errors）</strong></td><td>相机画面模糊或遮挡、移除部分摄像头视角，或对关节状态读数施加缩放、偏置与加性噪声</td></tr>
              <tr><td><code>单维度（E）</code></td><td><strong>执行误差（Execution Errors）</strong></td><td>引入控制指令延迟、锁定部分关节或限制关节运动范围</td></tr>
              <tr><td><code>组合</code></td><td><strong>双维度组合扰动（Combined）</strong></td><td>同时叠加两个维度的扰动：<code>M + O</code>、<code>M + E</code> 或 <code>O + E</code></td></tr>
            </tbody>
          </table>
        </div>
      `
    },

    "submission": {
      "group": "快速开始与使用",
      "title": "官方评测与排行榜提交",
      "subtitle": "在本地 EmbodiVerse-100 完成自测后，预约官方统一评测并发布至 EmbodiVerse 排行榜。",
      "html": `
        <div class="doc-card-grid">
          <a class="doc-card" href="./eval.html">
            <h4>提交官方评测申请 →</h4>
            <p>填写申请表单，预约 Model API、Policy SDK 或 Docker/Checkpoint 赛道的官方统一评测。</p>
          </a>
          <a class="doc-card" href="./leaderboard.html">
            <h4>查看官方排行榜 →</h4>
            <p>对比前沿模型、智能体框架在多领域与多扰动等级下的官方验证成绩。</p>
          </a>
        </div>

        <h2 id="evaluation-tracks">1. 支持的官方评测赛道</h2>
        <ol>
          <li><strong>Model API</strong>：提供稳定的 HTTPS VLM/LLM 端点（支持视觉与工具调用的 OpenAI 兼容 Responses、Chat Completions 或 Anthropic Messages），在统一 EmbodiVerse 智能体框架下评测。模型权重留在您自己的服务器上；排期确认后与评审团队私下对接凭证。</li>
          <li><strong>Policy SDK</strong>：将实现统一 <code>describe → observe → image → act</code> 接口的远程策略服务接入排期后的官方评测会话。</li>
          <li><strong>Repo / Docker / Checkpoint</strong>：提供可复现的代码仓库、Docker 镜像或权重，由评测团队在官方 GPU 集群托管运行。</li>
        </ol>

        <h2 id="submission-workflow">2. 申请流程</h2>
        <ol>
          <li><strong>本地验证</strong>：使用 <code>embodiverse-client</code> 在本地 <strong>EmbodiVerse-100</strong> 任务上跑通闭环交互。</li>
          <li><strong>提交申请</strong>：在 <a href="./eval.html">评测与贡献</a> 页面填写申请表（请勿在公开表单中粘贴私密 API 密钥），或发送邮件至 <code>embodiverse@mirros.ai</code>。</li>
          <li><strong>统一评测与核验</strong>：评测团队按统一仿真时限、步级物理判定器与配置回执安排正式运行。</li>
          <li><strong>榜单发布</strong>：通过核验的成绩与轨迹证据将发布至官方 <a href="./leaderboard.html">排行榜</a>。</li>
        </ol>

        <h2 id="integrity-protocols">3. 评测诚信与反作弊准则</h2>
        <ul>
          <li><strong>信息边界</strong>：智能体仅可访问公开的任务指令、控制通道描述、公开相机图像与声明的传感器读数；仿真器特权状态、判定容差与隐藏扰动参数仅判定器可见。</li>
          <li><strong>步级物理验证</strong>：成功与失败条件完全基于每步仿真内部物理状态独立判定。</li>
          <li><strong>统一框架与可审计性</strong>：官方回合完整记录动作序列、意图说明、公开观测、仿真耗时与校验回执。</li>
        </ul>
      `
    },

    "sim-tasks": {
      "group": "仿真任务",
      "title": "仿真任务概览",
      "subtitle": "EmbodiVerse（1,000 个任务 · 143 个本体）与开源本地集 EmbodiVerse-100（100 个任务 · 100 个本体）。",
      "html": `
        <p><strong>EmbodiVerse</strong> 在 NVIDIA Isaac Sim 5.1 与 Newton 多物理引擎中提供 <strong>1,000 个经过物理验证的仿真任务</strong>，覆盖 <strong>143 个机器人本体</strong>。每个任务包含写实 USD 场景、铰接机器人模型、自然语言指令、公开摄像头组、匿名控制通道与步级物理判定器。</p>
        <p><strong>EmbodiVerse-100</strong> 在 <a href="https://huggingface.co/datasets/MirroS-Lab/EmbodiVerse" target="_blank" rel="noopener">Hugging Face（<code>MirroS-Lab/EmbodiVerse</code>）</a> 上以模块化分片形式开源 <strong>100 个任务（覆盖 100 个本体）</strong>，开箱即可用于本地运行与策略开发。</p>

        <h2 id="world-axis-orientation">世界坐标轴方向</h2>
        <p>所有 EmbodiVerse 仿真场景统一采用 Z 轴向上的右手坐标系：</p>
        <div class="axis-triad-box">
          <span>世界坐标轴</span>
          <span class="axis-x">● X 轴（红色 · 前方）</span>
          <span class="axis-y">● Y 轴（绿色 · 左方）</span>
          <span class="axis-z">● Z 轴（蓝色 · 上方）</span>
        </div>
        <div class="doc-callout">
          <strong class="callout-title">坐标与摄像头约定</strong>
          <p>场景与本体位姿采用米（<code>m</code>）与 <code>wxyz</code> 四元数；公开摄像头输出带分辨率与仿真时间戳的 640×480 RGB 图像。</p>
        </div>

        <h2 id="task-domain-groups">五大领域覆盖（EmbodiVerse-100 分布）</h2>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr><th>应用领域</th><th>任务编号前缀</th><th>EmbodiVerse-100</th><th>代表性任务场景</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Engineering（工程）</strong></td><td><code>T1xx</code></td><td>38 个任务 · 38 个本体</td><td>钻杆短节暂存、自动砌砖、打桩施工、轴承压装、六足跨沟、水下阀门作业</td></tr>
              <tr><td><strong>Transport（交通物流）</strong></td><td><code>T2xx</code></td><td>28 个任务 · 28 个本体</td><td>包裹扫码、无杆飞机推出、叉车托盘搬运、港口起重机卸货、行李传送</td></tr>
              <tr><td><strong>Services（服务）</strong></td><td><code>T3xx</code></td><td>27 个任务 · 27 个本体</td><td>人形机器人装洗碗机、双臂力控背部按摩、手术缝合针交接、助老递物、落叶清扫</td></tr>
              <tr><td><strong>Agriculture（农林）</strong></td><td><code>T4xx</code></td><td>6 个任务 · 6 个本体</td><td>果园苹果采摘、林区原木收集、爬树修剪树枝、农田精准除草喷洒</td></tr>
              <tr><td><strong>Science（科学探索）</strong></td><td><code>T5xx</code></td><td>1 个任务 · 1 个本体</td><td>阿波罗登月舱终端着陆、空间站舱外巡检、月面挖掘与采样</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="featured-task-pages">精选 EmbodiVerse-100 交互任务</h2>
        <p>点击下方或左侧目录中的任意任务，观看仿真演示视频、查看接口规格并复制本地启动命令：</p>
        <div class="doc-card-grid">
          <a class="doc-card" href="#task-E001-T201">
            <h4>扫描包裹标签（<code>E001-T201</code>） →</h4>
            <p><strong>Franka Panda</strong> · Transport<br>运行进料传送带，使固定扫码器成功读取包裹上的二维码运单标签。</p>
          </a>
          <a class="doc-card" href="#task-E021-T302">
            <h4>装载洗碗机（<code>E021-T302</code>） →</h4>
            <p><strong>Unitree G1 Dex3</strong> · Services<br>将餐盘放入洗碗机下层碗架，推回碗架并关闭洗碗机门。</p>
          </a>
          <a class="doc-card" href="#task-E024-T101">
            <h4>暂存钻具短节（<code>E024-T101</code>） →</h4>
            <p><strong>Drill Pipe Handling System</strong> · Engineering<br>将指定的 NC50 钻具短节从管架搬运至被动插座并释放稳固。</p>
          </a>
          <a class="doc-card" href="#task-E034-T202">
            <h4>推出飞机（<code>E034-T202</code>） →</h4>
            <p><strong>Towbarless Aircraft Tractor</strong> · Transport<br>将挂接的飞机从机位推出至交接线，并停靠在指定航向。</p>
          </a>
          <a class="doc-card" href="#task-E020-T102">
            <h4>跨越排水沟（<code>E020-T102</code>） →</h4>
            <p><strong>PhantomX Hexapod</strong> · Engineering<br>跨越无盖排水沟，使整机机身与六条腿全部稳停于对侧维护地面。</p>
          </a>
          <a class="doc-card" href="#task-E083-T401">
            <h4>采摘苹果（<code>E083-T401</code>） →</h4>
            <p><strong>Ripe Robotics Eve Mk5</strong> · Agriculture<br>采摘三颗成熟红苹果并放入机载果箱中。</p>
          </a>
          <a class="doc-card" href="#task-E089-T301">
            <h4>背部按摩（<code>E089-T301</code>） →</h4>
            <p><strong>Aescape Massage System</strong> · Services<br>以受控接触力覆盖背部两侧目标区域并避开脊柱，完成后抬离双按摩头。</p>
          </a>
          <a class="doc-card" href="#task-E113-T505">
            <h4>设施区月面着陆（<code>E113-T505</code>） →</h4>
            <p><strong>Apollo Lunar Module</strong> · Science<br>在包含设施的地形中选定合适着陆点，四只着陆腿平稳触地并关闭全部推进器。</p>
          </a>
        </div>
      `
    },

    "domain-randomization": {
      "group": "仿真任务",
      "title": "扰动偏移体系",
      "subtitle": "在模型缺失、观测误差、执行误差与组合扰动下评估在线闭环物理适应能力。",
      "html": `
        <h2 id="perturbation-architecture">三个正交扰动维度</h2>
        <p>EmbodiVerse 在保持任务目标和物理可解性不变的前提下，从三个维度刻画真实部署中的传感、执行与建模不确定性：</p>
        <ul>
          <li><strong>模型缺失（<code>M</code>）</strong>：不提供本体 URDF 与网格文件，要求智能体通过闭环交互辨识运动学结构与通道作用。</li>
          <li><strong>观测误差（<code>O</code>）</strong>：对 RGB 视角施加模糊或遮挡、禁用部分摄像头，或在关节反馈中叠加缩放、偏置与噪声。</li>
          <li><strong>执行误差（<code>E</code>）</strong>：施加指令延迟、锁定部分关节或限制关节运动范围。</li>
          <li><strong>组合扰动</strong>：同时叠加两个维度的扰动（<code>M+O</code>、<code>M+E</code>、<code>O+E</code>），检验复合退化下的适应能力。</li>
        </ul>

        <h2 id="local-lighting-control">本地任务包参数调节</h2>
        <p>通过 <code>console.py</code> 或 <code>LocalClient</code> 启动本地任务时，可设置随机种子及支持的环境参数（例如场景光照倍率）：</p>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>python · 通过 LocalClient 设置种子与光照</span><button type="button" class="copy-code-btn" data-copy="env.start(\n    task_id=&quot;E001-T201&quot;,\n    terms_sha256=lic[&quot;terms_sha256&quot;],\n    accept_data_license=True,\n    accept_nvidia_eula=True,\n    seed=42,\n    lighting_scale=0.8,\n)\nenv.set_lighting(1.2)">复制</button></div>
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
      "group": "仿真任务",
      "title": "多 GPU 执行与验证",
      "subtitle": "高吞吐多 GPU 调度、隔离会话工作目录以及确定性步级物理判定。",
      "html": `
        <h2 id="multi-gpu-scheduling">多 GPU 调度与运行隔离</h2>
        <p>EmbodiVerse 支持在多 GPU 主机上以零状态串扰的方式并行调度评测会话：</p>
        <ul>
          <li><strong>最低负载 GPU 选择</strong>：工作进程在绑定渲染与物理设备前检查各卡实时利用率与空闲显存。</li>
          <li><strong>独立会话工作目录</strong>：每个回合运行在独立的临时工作区（<code>0700</code>）内，停止或切换任务时自动清理。</li>
          <li><strong>步级物理判定</strong>：任务成功、保持时长与安全限制均在每个控制步直接依据内部仿真状态验证，并输出配置 SHA-256 回执与轨迹日志。</li>
        </ul>
      `
    },

    "common-issues": {
      "group": "常见问题",
      "title": "常见问题概览",
      "subtitle": "快速排查本地运行时安装、首次着色器编译、Blender 5.2.3 LTS、远程 SSH 转发与官方评测申请问题。",
      "html": `
        <div class="doc-card-grid">
          <a class="doc-card" href="#installation-issues">
            <h4>安装与运行时 →</h4>
            <p>首次启动编译耗时、Blender 5.2.3 LTS 配置、NVIDIA Vulkan/EGL 库、磁盘与显存要求及条款确认。</p>
          </a>
          <a class="doc-card" href="#evaluation-issues">
            <h4>本地运行与评测 →</h4>
            <p>远程 SSH 端口转发、切换任务与显存释放、<code>LocalClient</code> 连接排查以及官方评测申请方式。</p>
          </a>
        </div>
      `
    },

    "installation-issues": {
      "group": "常见问题",
      "title": "安装与运行时问题",
      "subtitle": "解决 Ubuntu GPU 运行时、Blender 配置及首次初始化常见问题。",
      "html": `
        <h2 id="cold-start-time">1. 首次启动需要 5–13 分钟才进入 READY</h2>
        <p><strong>原因</strong>：在新 GPU 主机上首次启动任务时，NVIDIA Isaac Sim RTX 与 Newton 会编译 GPU 着色器与 CUDA 物理内核。</p>
        <p><strong>处理</strong>：请耐心等待首次编译完成，勿中途强制中断；后续启动会复用缓存，速度显著提升。</p>

        <h2 id="blender-setup">2. Blender 渲染任务的 Blender 5.2.3 LTS 路径配置</h2>
        <p><strong>处理</strong>：注册任务前运行一次 <code>sudo bash ./task_env/tooling/install_blender.sh</code>，将便携版 Blender <code>5.2.3 LTS</code> 安装到 <code>/opt/blender</code>。如果本机已有 Blender <code>5.2+</code>，可通过 <code>sudo EMBODIVERSE_BLENDER=/path/to/blender python3 ./task_env/tooling/install_local.py</code> 指定路径。</p>

        <h2 id="license-not-accepted">3. 启动请求返回 LICENSE_NOT_ACCEPTED</h2>
        <p><strong>原因与处理</strong>：启动仿真前必须显式接受资产条款与 NVIDIA 运行时 EULA。执行 <code>python ./task_env/tooling/ev_client.py start --task E001-T201</code> 并在提示处输入 <code>I AGREE</code>，或在 <code>http://127.0.0.1:8878</code> 勾选两项条款。</p>

        <h2 id="disk-and-vram">4. 磁盘空间或 GPU 显存不足</h2>
        <p><strong>处理</strong>：下载全部 100 个 <strong>EmbodiVerse-100</strong> 任务需 <strong>&gt;= 150 GB</strong> 可用磁盘空间；磁盘较小时（&gt;= 45 GB）可先只下载单个入门分片（<code>tasks/E001-T201.tar.gz</code>），或用 <code>--install-root /data/embodiverse-task</code> 指定到大容量数据盘。单个运行中的 RTX 任务需至少 <strong>12 GB</strong> 空闲显存。</p>
      `
    },

    "evaluation-issues": {
      "group": "常见问题",
      "title": "本地运行与评测问答",
      "subtitle": "排查 LocalClient 连接、远程 SSH 会话、显存清理与官方评测申请相关问题。",
      "html": `
        <h2 id="ssh-port-forwarding">1. 通过 SSH 使用浏览器控制台或 LocalClient</h2>
        <p><strong>处理</strong>：SSH 隧道转发时须保持本地端口与远端端口完全一致（<code>ssh -N -L 127.0.0.1:8878:127.0.0.1:8878 user@gpu-server</code>），本地回环服务会校验 HTTP <code>Host</code> 头。关闭浏览器标签页或停止 <code>console.py</code> 不会关闭运行中的 GPU 仿真，使用完毕请执行 <code>python ./task_env/tooling/ev_client.py stop</code> 释放显存。</p>

        <h2 id="hf-download-auth">2. Hugging Face 下载鉴权</h2>
        <p><strong>处理</strong>：安装 <code>huggingface_hub</code> 后，如拉取 <code>MirroS-Lab/EmbodiVerse</code> 提示登录，执行一次 <code>hf auth login</code> 即可。</p>

        <h2 id="official-eval-faq">3. 如何预约官方排行榜评测</h2>
        <p><strong>处理</strong>：先在本地 <strong>EmbodiVerse-100</strong> 上验证策略闭环，再前往 <a href="./eval.html">评测与贡献</a> 页面提交申请。请勿在公开表单中填写私密 API 密钥，团队会通过您预留的联系方式私下完成对接并安排正式评测。</p>
      `
    },
    "task-E001-T201": {
      "group": "仿真任务",
      "title": "扫描包裹标签（E001-T201）",
      "subtitle": "Transport · 本体：Franka Panda",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E001-T201.webp?v=c8b74bf4f973" src="./media/videos/tasks/E001-T201.mp4?v=c8b74bf4f973"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">TRANSPORT</p>
              <h3>扫描包裹标签</h3>
              <p>运行进料传送带，使固定扫码器成功读取包裹上的二维码运单标签。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E001-T201</dd></div>
                <div><dt>本体</dt><dd>Franka Panda</dd></div>
                <div><dt>动作空间</dt><dd>7 自由度机械臂 + 平行夹爪 + 传送带</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：运行进料传送带，使固定扫码器成功读取包裹上的二维码运单标签。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E001-T201</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Transport（交通物流）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Franka Panda</td></tr>
              <tr><td><strong>控制空间</strong></td><td>7 自由度机械臂 + 平行夹爪 + 传送带</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E001-T201 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E001-T201\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E001-T201">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E001-T201
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E001-T201</code></pre>
        </div>
      `
    },

    "task-E021-T302": {
      "group": "仿真任务",
      "title": "装载洗碗机（E021-T302）",
      "subtitle": "Services · 本体：Unitree G1 Dex3",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E021-T302.webp?v=93317e42a56a" src="./media/videos/tasks/E021-T302.mp4?v=93317e42a56a"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">SERVICES</p>
              <h3>装载洗碗机</h3>
              <p>将餐盘放入洗碗机下层碗架，推回碗架并关闭洗碗机门。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E021-T302</dd></div>
                <div><dt>本体</dt><dd>Unitree G1 Dex3</dd></div>
                <div><dt>动作空间</dt><dd>人形上半身 + Dex3 灵巧手</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：将餐盘放入洗碗机下层碗架，推回碗架并关闭洗碗机门。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E021-T302</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Services（服务）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Unitree G1 Dex3</td></tr>
              <tr><td><strong>控制空间</strong></td><td>人形上半身 + Dex3 灵巧手</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E021-T302 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E021-T302\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E021-T302">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E021-T302
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E021-T302</code></pre>
        </div>
      `
    },

    "task-E024-T101": {
      "group": "仿真任务",
      "title": "暂存钻具短节（E024-T101）",
      "subtitle": "Engineering · 本体：Drill Pipe Handling System",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E024-T101.webp?v=6d3141006c23" src="./media/videos/tasks/E024-T101.mp4?v=6d3141006c23"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">ENGINEERING</p>
              <h3>暂存钻具短节</h3>
              <p>将指定的 NC50 钻具短节从管架搬运至被动插座并释放稳固。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E024-T101</dd></div>
                <div><dt>本体</dt><dd>Drill Pipe Handling System</dd></div>
                <div><dt>动作空间</dt><dd>铰接式重型液压机械臂</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：将指定的 NC50 钻具短节从管架搬运至被动插座并释放稳固。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E024-T101</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Engineering（工程）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Drill Pipe Handling System</td></tr>
              <tr><td><strong>控制空间</strong></td><td>铰接式重型液压机械臂</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E024-T101 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E024-T101\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E024-T101">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E024-T101
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E024-T101</code></pre>
        </div>
      `
    },

    "task-E034-T202": {
      "group": "仿真任务",
      "title": "推出飞机（E034-T202）",
      "subtitle": "Transport · 本体：Towbarless Aircraft Tractor",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E034-T202.webp?v=0906cc889c6a" src="./media/videos/tasks/E034-T202.mp4?v=0906cc889c6a"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">TRANSPORT</p>
              <h3>推出飞机</h3>
              <p>将挂接的飞机从机位推出至交接线，并停靠在指定航向。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E034-T202</dd></div>
                <div><dt>本体</dt><dd>Towbarless Aircraft Tractor</dd></div>
                <div><dt>动作空间</dt><dd>全轮驱动 + 转向 + 前起落架托举机构</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：将挂接的飞机从机位推出至交接线，并停靠在指定航向。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E034-T202</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Transport（交通物流）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Towbarless Aircraft Tractor</td></tr>
              <tr><td><strong>控制空间</strong></td><td>全轮驱动 + 转向 + 前起落架托举机构</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E034-T202 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E034-T202\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E034-T202">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E034-T202
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E034-T202</code></pre>
        </div>
      `
    },

    "task-E020-T102": {
      "group": "仿真任务",
      "title": "跨越排水沟（E020-T102）",
      "subtitle": "Engineering · 本体：PhantomX Hexapod",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E020-T102.webp?v=95be8ed8afa9" src="./media/videos/tasks/E020-T102.mp4?v=95be8ed8afa9"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">ENGINEERING</p>
              <h3>跨越排水沟</h3>
              <p>跨越无盖排水沟，使整机机身与六条腿全部稳停于对侧维护地面。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E020-T102</dd></div>
                <div><dt>本体</dt><dd>PhantomX Hexapod</dd></div>
                <div><dt>动作空间</dt><dd>18 自由度六足运动</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：跨越无盖排水沟，使整机机身与六条腿全部稳停于对侧维护地面。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E020-T102</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Engineering（工程）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>PhantomX Hexapod</td></tr>
              <tr><td><strong>控制空间</strong></td><td>18 自由度六足运动</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E020-T102 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E020-T102\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E020-T102">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E020-T102
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E020-T102</code></pre>
        </div>
      `
    },

    "task-E083-T401": {
      "group": "仿真任务",
      "title": "采摘苹果（E083-T401）",
      "subtitle": "Agriculture · 本体：Ripe Robotics Eve Mk5",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E083-T401.webp?v=e3c53393f6c9" src="./media/videos/tasks/E083-T401.mp4?v=e3c53393f6c9"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">AGRICULTURE</p>
              <h3>采摘苹果</h3>
              <p>采摘三颗成熟红苹果并放入机载果箱中。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E083-T401</dd></div>
                <div><dt>本体</dt><dd>Ripe Robotics Eve Mk5</dd></div>
                <div><dt>动作空间</dt><dd>果园移动平台 + 吸附采摘臂</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：采摘三颗成熟红苹果并放入机载果箱中。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E083-T401</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Agriculture（农林）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Ripe Robotics Eve Mk5</td></tr>
              <tr><td><strong>控制空间</strong></td><td>果园移动平台 + 吸附采摘臂</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E083-T401 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E083-T401\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E083-T401">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E083-T401
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E083-T401</code></pre>
        </div>
      `
    },

    "task-E089-T301": {
      "group": "仿真任务",
      "title": "背部按摩（E089-T301）",
      "subtitle": "Services · 本体：Aescape Massage System",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E089-T301.webp?v=75e367f8765a" src="./media/videos/tasks/E089-T301.mp4?v=75e367f8765a"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">SERVICES</p>
              <h3>背部按摩</h3>
              <p>以受控接触力覆盖背部两侧目标区域并避开脊柱，完成后抬离双按摩头。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E089-T301</dd></div>
                <div><dt>本体</dt><dd>Aescape Massage System</dd></div>
                <div><dt>动作空间</dt><dd>双臂力控按摩机构</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：以受控接触力覆盖背部两侧目标区域并避开脊柱，完成后抬离双按摩头。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E089-T301</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Services（服务）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Aescape Massage System</td></tr>
              <tr><td><strong>控制空间</strong></td><td>双臂力控按摩机构</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E089-T301 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E089-T301\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E089-T301">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E089-T301
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E089-T301</code></pre>
        </div>
      `
    },

    "task-E113-T505": {
      "group": "仿真任务",
      "title": "设施区月面着陆（E113-T505）",
      "subtitle": "Science · 本体：Apollo Lunar Module",
      "html": `
        <div class="stage" style="margin-bottom:24px;">
          <div class="player-wrap">
            <video controls autoplay loop muted playsinline preload="metadata" poster="./media/images/task-previews/E113-T505.webp?v=d6a71a0fd1bc" src="./media/videos/tasks/E113-T505.mp4?v=d6a71a0fd1bc"></video>
          </div>
          <aside class="task-info">
            <div>
              <p class="eyebrow">SCIENCE</p>
              <h3>设施区月面着陆</h3>
              <p>在包含设施的地形中选定合适着陆点，四只着陆腿平稳触地并关闭全部推进器。</p>
              <dl>
                <div><dt>任务编号</dt><dd>E113-T505</dd></div>
                <div><dt>本体</dt><dd>Apollo Lunar Module</dd></div>
                <div><dt>动作空间</dt><dd>下降发动机 + 姿态控制推进器</dd></div>
                <div><dt>摄像头</dt><dd>公开 RGB 视角（640×480）</dd></div>
              </dl>
            </div>
            <div>
              <a class="button primary" href="./eval.html" style="width:100%;">申请官方评测 →</a>
            </div>
          </aside>
        </div>
        <h2 id="task-specification">任务规格与契约</h2>
        <p><strong>任务目标</strong>：在包含设施的地形中选定合适着陆点，四只着陆腿平稳触地并关闭全部推进器。</p>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead><tr><th>属性</th><th>契约值</th></tr></thead>
            <tbody>
              <tr><td><strong>任务标识</strong></td><td><code>E113-T505</code>（EmbodiVerse-100）</td></tr>
              <tr><td><strong>应用领域</strong></td><td>Science（科学探索）</td></tr>
              <tr><td><strong>机器人本体</strong></td><td>Apollo Lunar Module</td></tr>
              <tr><td><strong>控制空间</strong></td><td>下降发动机 + 姿态控制推进器</td></tr>
              <tr><td><strong>公开摄像头流</strong></td><td>公开 RGB 视角（640×480）</td></tr>
              <tr><td><strong>扰动等级</strong></td><td><code>L1</code>（标准）、<code>L2</code>（单维度 <code>M / O / E</code>）、<code>L3</code>（组合）</td></tr>
            </tbody>
          </table>
        </div>
        <h2 id="launch-command">本地运行（EmbodiVerse-100）</h2>
        <div class="doc-code-block">
          <div class="doc-code-header"><span>bash · 启动 E113-T505 并录制视频</span><button type="button" class="copy-code-btn" data-copy="python ./task_env/tooling/ev_client.py start --task E113-T505\npython examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E113-T505">复制</button></div>
          <pre><code>python ./task_env/tooling/ev_client.py start --task E113-T505
python examples/minimal_example.py --steps 15 --fps 5 --out ./gpu_eval_E113-T505</code></pre>
        </div>
      `
    }
  },
  "ui": {
    "Overview": "概览",
    "EmbodiVerse Wiki": "EmbodiVerse 文档",
    "Quick Start & Usage": "快速开始与使用",
    "Quick Start & Agent Setup": "快速开始与智能体部署",
    "Install & Download": "安装与下载",
    "Launch Tasks & Video": "启动任务与录屏",
    "Python SDK (LocalClient)": "Python SDK（LocalClient）",
    "Configurations": "配置",
    "Official Evaluation": "官方评测与登榜",
    "Simulation Tasks": "仿真任务",
    "Task Overview": "任务概览",
    "Disruption Shifts": "扰动偏移体系",
    "Multi-GPU & Verification": "多 GPU 执行与验证",
    "Common Issues": "常见问题",
    "Installation & Runtime": "安装与运行时",
    "Local Runs & Evaluation": "本地运行与评测",
    "Home": "首页",
    "Document": "文档",
    "Leaderboard": "排行榜",
    "Eval & Contribute": "评测与贡献",
    "Report": "报告",
    "Coming soon": "即将发布",
    "Search docs": "搜索文档",
    "Contents": "目录",
    "On this page": "本页内容",
    "Skip to content": "跳转到正文",
    "Scan Parcel Label": "扫描包裹标签",
    "Load Dishwasher": "装载洗碗机",
    "Stage Pup Joint": "暂存钻具短节",
    "Push Back Aircraft": "推出飞机",
    "Cross Drainage Channel": "跨越排水沟",
    "Harvest Apples": "采摘苹果",
    "Massage Back": "背部按摩",
    "Land In Facility Environment": "设施区月面着陆",
    "A benchmark for evaluating the physical intelligence of foundation models across diverse robotic embodiments and open-world tasks.": "用于评估基础模型在多样机器人本体与开放世界任务中的物理智能的基准。",
    "Resources": "资源",
    "Demo": "演示",
    "FAQ": "常见问题",
    "Citation": "引用",
    "Get involved": "参与项目",
    "Evaluate a Model": "评测模型",
    "Submission Guide": "提交指南",
    "Contact": "联系我们",
    "Back to top": "返回顶部"
  }
};
