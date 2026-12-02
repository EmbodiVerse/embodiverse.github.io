"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const displayTaskId = id => window.EV_CATALOG_LABELS?.[id]?.id || id;
  const portalSignIn = $("portal-sign-in");
  const clientEndpoint = "https://yorkshire-subsidiary-forever-returns.trycloudflare.com";
  let track = "model_api",
    ready = false,
    serviceMode = "offline",
    pending = null,
    submissionId = null,
    busy = false,
    pollTimer = null;
  const replayUrls = [];
  let monitorGeneration = 0;
  let releaseCatalog = null;
  let webSession = false;
  let recentResult = "";
  let modelConnectionError = "";
  let pollFailures = 0;
  let sdkView = null;

  const progressPhases = {
    configure_model: [0, "Model configuration required", "Add the model API connection to continue."],
    queued: [1, "Queued", "Waiting for an evaluation worker."],
    checking_model: [1, "Checking model compatibility", "Testing the API with synthetic input before launching the GPU task."],
    model_rejected: [null, "Model compatibility check failed", "Check your model connection and start a new submission."],
    preparing_harbor: [2, "Preparing Harbor", "Loading the task and preparing the evaluation environment."],
    starting_simulator: [2, "Starting simulation", "The GPU simulator is preparing the task and its first observation."],
    waiting_for_model: [3, "Waiting for model response", "The task is ready. Waiting for the first recorded model response."],
    running_task: [3, "Running task", "The agent is receiving observations and issuing actions."],
    verifying: [4, "Verifying result", "Harbor is checking the task outcome and score."],
    stopping: [null, "Stopping evaluation", "Saving the recorded trajectory and shutting down the episode."],
    stopped: [null, "Evaluation stopped", "Any retained replay appears below."],
    replay_queued: [5, "Replay queued", "The score is available. Waiting for the replay renderer."],
    rendering_replay: [5, "Rendering replay", "The score is available. Rendering the saved trajectory."],
    complete: [6, "Evaluation complete", "See the verified results below."],
    interrupted: [null, "Evaluation interrupted", "See the last recorded result below."]
  };

  const formatter = new Intl.NumberFormat(undefined, {maximumFractionDigits: 3});
  const modelErrors = {
    MODEL_DATA_CONSENT_REQUIRED: "Confirm how the evaluation service will send data to your model provider.",
    INVALID_MODEL_PROTOCOL: "Select the API protocol supported by your endpoint.",
    MODEL_ENDPOINT_NOT_PUBLIC: "The model address must resolve only to public IP addresses.",
    MODEL_API_AUTHENTICATION_FAILED: "The model provider rejected the API key or model permissions.",
    MODEL_API_PAYMENT_REQUIRED: "Check your balance or billing setup with the model provider.",
    MODEL_API_RATE_LIMITED: "The model provider rate-limited the connection.",
    MODEL_API_UNAVAILABLE: "The model provider returned a server error.",
    MODEL_API_UNREACHABLE: "The server could not reach the model API over HTTPS in time.",
    MODEL_API_PROTOCOL_MISMATCH: "The URL path does not match the selected API protocol.",
    MODEL_API_PROTOCOL_REJECTED: "The provider rejected the request. Check the URL, model ID, protocol and image support.",
    MODEL_API_REQUEST_INCOMPATIBLE: "The selected protocol could not carry the evaluation request.",
    MODEL_API_RESPONSE_INCOMPATIBLE: "The API response did not match the selected protocol.",
    MODEL_API_TOOL_CALL_REQUIRED: "The model did not return the tool call this evaluation requires.",
    MODEL_API_TOOL_RESULT_REQUIRED: "The model could not complete a response after receiving a tool result."
  };

  function renderProgress(value) {
    const data = value.progress;
    $("eval-progress").hidden = !data;
    if (!data) return;

    const state = progressPhases[data.phase] || progressPhases.preparing_harbor;
    const phaseLabel = $("eval-phase");
    if (phaseLabel.textContent !== state[1]) phaseLabel.textContent = state[1];
    const scope = value.manifest?.evaluation_scope;
    const related = releaseCatalog?.id === value.manifest?.benchmark_release;
    const entries = related ? releaseCatalog.tasks.filter(t => scope?.kind === "release" || t.id === scope?.task_id) : [];
    const total = data.total_episodes ?? entries.reduce((sum, task) => sum + task.episode_count, 0);
    $("eval-episodes").textContent = total ? `${data.completed_episodes || 0} / ${total} verified` : "";
    $("eval-milestones").replaceChildren(...Array.from({length: 6}, (_, i) => {
      const segment = document.createElement("span");
      segment.className = state[0] === null ? "failed"
        : i < state[0] ? "done"
        : i === state[0] ? data.phase === "configure_model" ? "attention" : "current" : "";
      return segment;
    }));
    const task = data.task_id ? `${displayTaskId(data.task_id)}${data.episode_number ? ` · Episode ${data.episode_number}` : ""}` : "";
    const next = modelErrors[value.model_error] || (value.stop_requested && data.phase === "replay_queued"
      ? "Evaluation stopped. The retained trajectory is queued for rendering."
      : value.stop_requested && data.phase === "rendering_replay"
      ? "Evaluation stopped. Rendering the retained trajectory."
      : (
      data.phase === "configure_model" && modelConnectionError ? modelConnectionError : state[2]
    ));
    $("eval-progress-detail").textContent = task ? `${task}. ${next}` : next;
    const isClientSession = value.evaluation_track === "client_session" || value.manifest?.execution === "remote";
    const metrics = isClientSession ? [
      ["Heartbeats (5s)", data.model_responses, "Lightweight client heartbeats renewing the active session."],
      ["Idle lease", data.idle_lease_remaining_sec, "Seconds remaining before the server releases an idle GPU session.", " s"],
      ["Control steps", data.control_steps, "Applied control steps in this episode."],
      ["Simulation time", data.simulation_seconds, "Time advanced inside the simulator.", " s"]
    ] : [
      ["Model API responses", data.model_responses, "Unique model API responses recorded for this episode."],
      ["Task requests", data.task_requests, "Environment requests recorded for this episode."],
      ["Control steps", data.control_steps, "Applied control steps in this episode."],
      ["Simulation time", data.simulation_seconds, "Time advanced inside the simulator.", " s"]
    ];
    $("eval-progress-metrics").replaceChildren(...metrics.map(([label, number, hint, unit]) => {
      const item = document.createElement("div");
      const key = document.createElement("dt");
      key.textContent = label;
      key.title = hint;
      const val = document.createElement("dd");
      val.textContent = typeof number === "number" ? formatter.format(number) + (unit || "") : "—";
      item.append(key, val);
      return item;
    }));
  }


  let activeContractTab = "spec";

  function currentSelectedTaskId() {
    if ($("eval-scope") && $("eval-scope").value === "release") return "all";
    return ($("eval-task") && $("eval-task").value) || "E001-T301";
  }

  function updateClientSdkGuide() {
    if (!$("client-sdk-guide")) return;
    const origin = clientEndpoint;
    const tid = currentSelectedTaskId();
    const displayTid = tid === "all" ? "Entire release" : displayTaskId(tid);
    if ($("client-fixed-endpoint")) $("client-fixed-endpoint").textContent = origin;
    if ($("contract-task-badge")) $("contract-task-badge").textContent = displayTid;

    const contractSnippets = {
      spec: `# Read the clock and limits from the selected task's live session.
spec, obs = env.wait_until_ready()
task = spec["task"]
control_dt = task["control_dt"]
limit = task["max_control_steps"]
simulation_deadline = limit * control_dt if limit is not None else None
print("Control frequency (Hz):", 1 / control_dt)
print("Simulation deadline (s):", simulation_deadline)
print("Max ticks per action:", task["max_steps_per_action"])
print("Action channels:", spec["action_space"]["channels"])`,
      obs: `# The reply contains the actual task clock, observation, and available camera bytes.
obs = env.get_obs(include_media=True)
print("Simulation time (s):", obs["sim_time"])
print("Control step:", obs["control_step"])
print("Task observation:", obs["observation"])
print("Available cameras:", list(obs.get("media_blobs", {})))`,
      act: `# 3. Sent by Client: obs = env.act(action, steps=20, reasoning="...", render_obs=True)
# Use the bounds and tick limit returned for the active task.
obs = env.act(
    action=policy(spec, obs),
    steps=min(20, task["max_steps_per_action"]),  # Each tick advances task["control_dt"] seconds.
    reasoning="Aligning gripper above target grasp pose",
    render_obs=True
)`,
      lease: `# The idle lease starts after warmup. A 5-second heartbeat renews the 30-second lease.
# The task decides when to end and returns the recorded termination reason.
# TaskView follows the recorded simulation timestamps. Long videos show their playback speed.
status = env.submission_status()
for result in status["results"]:
    print(result["rollout_result"], result["reason"], result["success_score"])
    if result.get("replay", {}).get("state") == "ready":
        env.download_video(result["task_id"] + "_replay.mp4", episode_id=result["episode_id"])`
    };

    if ($("contract-preview-code")) {
      $("contract-preview-code").textContent = contractSnippets[activeContractTab] || contractSnippets.spec;
    }

    const demoCode = `import random
import time
from embodiverse_client import UnifiedEpisodeSession, start_client_eval

ENDPOINT = "${origin}"
TASK_ID  = "${tid}"
rng = random.Random(42)

def random_action_policy(spec, obs):
    low, high = spec["action_space"]["low"], spec["action_space"]["high"]
    # Random action baseline (expected score: 0.0 / failure) — replace with your model
    return [round(rng.uniform(lo, hi), 4) for lo, hi in zip(low, high)]

run = start_client_eval(ENDPOINT, task_id=TASK_ID, policy_name="random-action-baseline")
print("Submission ID:", run.session_id)
if run.status_url:
    print("Watch this run in the portal:", run.status_url)

session = run
while True:
    with session as env:
        spec, obs = env.wait_until_ready(on_progress=lambda p: print("State:", p["session_state"]))
        task = spec["task"]
        index = env.submission_status()["active_episode"]["index"]
        # Batch about two simulated seconds at a time. The task ends the episode.
        steps = min(task["max_steps_per_action"], max(1, int(2 / task["control_dt"])))
        while not env.finished and not obs.get("terminated", False):
            obs = env.act(random_action_policy(spec, obs), steps=steps,
                          reasoning="Random action baseline (seed=42)", render_obs=False)
            if not obs.get("ok", True):
                raise RuntimeError(obs.get("error", "Action rejected"))

    status = session.submission_status()
    while status["status"] in {"approved", "running", "stopping"}:
        if (status.get("active_episode") or {}).get("index", -1) > index:
            break
        time.sleep(2)
        status = session.submission_status()
    if status["status"] in {"completed", "interrupted", "rejected"}:
        for result in status["results"]:
            print(result["task_id"], result["reason"], "| Score:", result["success_score"])
        break
    session = UnifiedEpisodeSession(ENDPOINT, run.transport.token, run.session_id)`;

    if ($("minimal-client-code")) {
      $("minimal-client-code").textContent = demoCode;
    }
  }

  document.querySelectorAll(".contract-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      activeContractTab = btn.dataset.contract || "spec";
      document.querySelectorAll(".contract-tab").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
        b.setAttribute("aria-pressed", String(b === btn));
        b.tabIndex = b === btn ? 0 : -1;
      });
      updateClientSdkGuide();
    });
  });

  document.querySelector(".contract-tabs").addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll(".contract-tab")];
    const index = tabs.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].click(); tabs[next].focus();
  });

  if ($("copy-fixed-endpoint")) {
    $("copy-fixed-endpoint").addEventListener("click", () => {
      navigator.clipboard?.writeText($("client-fixed-endpoint").textContent);
      $("copy-fixed-endpoint").textContent = "Copied ✓";
      setTimeout(() => { $("copy-fixed-endpoint").textContent = "Copy Endpoint"; }, 1800);
    });
  }

  if ($("copy-minimal-demo")) {
    $("copy-minimal-demo").addEventListener("click", () => {
      navigator.clipboard?.writeText($("minimal-client-code").textContent);
      $("copy-minimal-demo").textContent = "Copied minimal_client_demo.py ✓";
      setTimeout(() => { $("copy-minimal-demo").textContent = "Copy minimal_client_demo.py"; }, 1800);
    });
  }

  if ($("run-minimal-demo-live")) {
    $("run-minimal-demo-live").addEventListener("click", async () => {
      if (!ready || busy) return;
      const btn = $("run-minimal-demo-live");
      btn.disabled = true;
      busy = true;
      controls();
      try {
        const tid = currentSelectedTaskId();
        const scope = tid === "all" ? {kind: "release"} : {kind: "single", task_id: tid};
        const relId = releaseCatalog?.id || ($("eval-release").value || "ev-l1-official-v1").trim();
        $("submit-feedback").textContent = "Starting Morphology A client session & connecting WebSocket demo…";
        const created = await request("./v1/submissions", {
          request_id: crypto.randomUUID(),
          manifest: {
            benchmark_release: relId,
            policy_name: "minimal-client-demo",
            model_revision: "v1.0",
            code_revision: "local-dev",
            execution: "remote",
            evaluation_scope: scope,
            protocol_version: "ev-remote-v1",
            terms_version: "ev-evaluation-preview-v1",
            terms_accepted: true
          }
        });
        submissionId = created.id;
        $("status-id").value = submissionId;
        if (serviceMode === "replay_pilot") sessionStorage.setItem("ev-last-submission", submissionId);
        monitorGeneration++;
        if (pollTimer) clearTimeout(pollTimer);
        showStatus(created);
        const launched = await request(`./v1/submissions/${encodeURIComponent(submissionId)}/session/demo`, {});
        showStatus(launched);
        schedulePoll(submissionId, 800);
      } catch (err) {
        $("submit-feedback").textContent = err.message;
      } finally {
        busy = false;
        btn.disabled = false;
        controls();
      }
    });
  }

  function renderScope() {
    const available = (["replay_pilot", "embedded_live"].includes(serviceMode) || track === "remote") && !!releaseCatalog;
    $("eval-scope-fields").hidden = !available;
    $("eval-scope-fields").disabled = !available || (track === "model_api" && !!pending);
    if (!available) {
      updateClientSdkGuide();
      return;
    }
    const whole = $("eval-scope").value === "release";
    $("eval-task-field").hidden = whole;
    $("eval-task-search-field").hidden = whole;
    $("eval-task").disabled = whole;
    const tasks = whole ? releaseCatalog.tasks.filter(t => t.episode_count > 0)
      : releaseCatalog.tasks.filter(t => t.id === $("eval-task").value);
    const runs = tasks.reduce((sum, t) => sum + t.episode_count, 0);
    const unavailable = releaseCatalog.tasks.length - tasks.length;
    $("eval-scope-note").textContent = whole
      ? `${tasks.length} tasks in this release · ${runs} episodes${unavailable ? ` · ${unavailable} awaiting validation` : ""}`
      : tasks.length ? `${tasks[0].levels.join(", ")} · ${runs} ${runs === 1 ? "episode" : "episodes"}`
      : "No runnable tasks match your search.";
    updateClientSdkGuide();
    controls();
  }

  function taskName(task) {
    return window.EV_CATALOG_LABELS?.[task.id]?.name || task.title || "";
  }

  function filterTasks() {
    if (!releaseCatalog) return;
    const select = $("eval-task");
    const chosen = select.value;
    const query = $("eval-task-search").value.trim().toLowerCase();
    const matches = releaseCatalog.tasks.filter(task => (
      `${task.id} ${displayTaskId(task.id)} ${taskName(task)}`.toLowerCase().includes(query)
    ));
    select.replaceChildren(...matches.map(task => {
      const option = document.createElement("option");
      const name = taskName(task);
      option.value = task.id;
      option.disabled = !task.episode_count;
      option.textContent = `${displayTaskId(task.id)}${name ? " · " + name : ""}${option.disabled ? " (Validation pending)" : ""}`;
      return option;
    }));
    if (matches.some(t => t.id === chosen && t.episode_count)) select.value = chosen;
    renderScope();
  }

  function setCatalog(release) {
    releaseCatalog = release;
    if (!release) return;
    $("eval-task-search").value = "";
    filterTasks();
  }

  $("eval-scope").addEventListener("change", renderScope);
  $("eval-task").addEventListener("change", renderScope);
  $("eval-task-search").addEventListener("input", filterTasks);

  const controls = () => {
    const missingTask = !!releaseCatalog && $("eval-scope").value === "single" && !$("eval-task").value;
    $("eval-submit").disabled = !ready || busy || missingTask;
    $("run-minimal-demo-live").disabled = !ready || busy || missingTask;
    if ($("status-refresh")) $("status-refresh").disabled = !ready || busy;
  };

  const apiOptions = Array.from(document.querySelectorAll(".api-option"));
  const modelUrl = $("model-url");
  let autoFilledUrl = "";

  function markApiOption(active) {
    apiOptions.forEach(button => button.setAttribute("aria-pressed", String(button === active)));
  }

  for (const button of apiOptions) {
    button.addEventListener("click", () => {
      const url = button.dataset.url;
      if (url && modelUrl.value !== url) {
        modelUrl.value = url;
        autoFilledUrl = url;
        $("model-key").value = "";
      } else if (!url && autoFilledUrl && modelUrl.value === autoFilledUrl) {
        modelUrl.value = "";
        autoFilledUrl = "";
        $("model-key").value = "";
      }
      markApiOption(button);
      if (button.dataset.protocol && !$("model-protocol").disabled) {
        $("model-protocol").value = button.dataset.protocol;
      }
      $("model-data-consent").checked = false;
      $("model-id").placeholder = button.dataset.apiKind === "vlm"
        ? "Vision model ID from your API service"
        : "Model ID from your API service";
      (url ? $("model-id") : modelUrl).focus();
    });
  }

  modelUrl.addEventListener("input", () => {
    $("model-data-consent").checked = false;
    markApiOption(apiOptions.find(button => button.dataset.apiKind === "other"));
  });

  function changeTrack(value) {
    if (busy) return;
    track = value;
    const api = track === "model_api";
    document.querySelectorAll(".eval-tabs [data-eval-track]").forEach(b => {
      b.setAttribute("aria-selected", String(b.dataset.evalTrack === value));
      b.tabIndex = b.dataset.evalTrack === value ? 0 : -1;
    });
    $("submission-panel").setAttribute("aria-labelledby", api ? "eval-tab-model" : "eval-tab-policy");
    $("model-fields").hidden = !api;
    $("model-fields").disabled = !api;
    document.querySelector(".api-options").hidden = !api;
    if ($("policy-custom-fields")) $("policy-custom-fields").hidden = api;
    if ($("client-sdk-guide")) $("client-sdk-guide").hidden = api;
    document.querySelectorAll(".advanced-protocol, .eval-terms, label.consent").forEach(el => {
      if (el.id !== "model-consent-field") el.hidden = !api;
    });
    if ($("eval-submit")) $("eval-submit").hidden = !api;
    if (!api && $("pilot-access")) $("pilot-access").hidden = true;
    ["eval-policy", "eval-code"].forEach(id => {
      if ($(id)) $(id).required = false;
    });
    const pilot = serviceMode === "replay_pilot";
    const openModelApi = api && !!releaseCatalog?.model_api;
    $("model-protocol-field").hidden = !openModelApi;
    $("model-protocol").disabled = !openModelApi;
    $("model-consent-field").hidden = !openModelApi;
    $("model-data-consent").disabled = !openModelApi;
    $("model-data-consent").required = openModelApi;
    $("eval-consent-label").textContent = openModelApi
      ? "I accept the benchmark evaluation terms."
      : "I accept the evaluation terms and authorize a test run against my model API.";
    renderScope();
    updateClientSdkGuide();
    $("eval-description").textContent = openModelApi
      ? "Evaluate any compatible model API on the selected Harbor tasks. Choose the protocol your endpoint supports."
      : pilot && api
      ? "Run the selected tasks in Harbor with a Responses-compatible model endpoint. Verified results appear here."
      : api
      ? serviceMode === "upstream"
        ? "Submit a model endpoint approved for this release. The official Harbor evaluator uses a Responses-compatible API."
        : "Use a public HTTPS endpoint that supports Chat Completions, Responses, or Messages. The test checks the response to a sample robotics prompt."
      : "Select a task below, inspect the unified Socket data format (spec / obs / act / heartbeat lease), and run the random-action Python client demo directly from your machine.";
    $("eval-submit-label").textContent = serviceMode === "embedded_live"
      ? "Check API connection"
      : "Run Evaluation";
    controls();
  }

  document.querySelectorAll("[data-eval-track]").forEach(b =>
    b.addEventListener("click", () => changeTrack(b.dataset.evalTrack))
  );

  function accessToken() {
    return ($("pilot-token").disabled ? $("eval-token").value : $("pilot-token").value).trim();
  }

  async function request(path, body, video = false) {
    const token = accessToken();
    const statusPath = sdkView && `./v1/submissions/${sdkView.id}`;
    const viewCode = statusPath && body === undefined
      && (path === statusPath || path.startsWith(statusPath + "/replays/"))
      ? sdkView.code : null;
    if (!webSession && !token) throw new Error("Enter your evaluation access token.");
    let response;
    try {
      response = await fetch(path, {
        method: body === undefined ? "GET" : "POST",
        headers: {
          ...(!webSession ? {Authorization: "Bearer " + token} : {}),
          ...(viewCode ? {"X-EmbodiVerse-Status-Code": viewCode} : {}),
          "Content-Type": "application/json"
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal: AbortSignal.timeout(45000)
      });
    } catch {
      throw new Error(
        "Connection interrupted. Retry the same submission or check its status using the Submission ID."
      );
    }
    if (video && response.ok && response.headers.get("Content-Type") === "video/mp4") {
      return response.blob();
    }
    let value;
    try {
      value = await response.json();
    } catch {
      throw new Error("The evaluation service did not return a valid JSON response.");
    }
    if (!response.ok || value.ok === false) {
      const code = value.error?.code;
      const friendly = {
        NOT_FOUND: "This submission is unavailable in this browser session. For a terminal run, open the status link printed by the SDK.",
        MODEL_NOT_APPROVED_FOR_RELEASE: "This model or endpoint is not approved for the current release.",
        INVALID_MODEL_CONNECTION: "Check the model ID, API URL and API key.",
        INVALID_MODEL_ENDPOINT: "Enter a public HTTPS model API URL.",
        RELEASE_MISMATCH: "The release has changed. Refresh the page and start a new submission."
      };
      throw new Error(modelErrors[code] || friendly[code] || (
        typeof code === "string" && /^[A-Z_]+$/.test(code)
          ? code.replaceAll("_", " ")
          : "The evaluation service rejected this request."
      ));
    }
    return value;
  }

  function renderReplay(box, sid, result) {
    const replay = result.replay;
    const row = document.createElement("p");
    row.textContent = {
      queued: "Replay queued", rendering: "Generating trajectory replay…",
      ready: replay.partial ? "Partial TaskView replay" : "TaskView replay",
      failed: "The saved trajectory could not be rendered.",
      unavailable: replay.note || "No replay was retained for this episode."
    }[replay.state] || "Replay unavailable";
    box.append(row);
    const actions = document.createElement("div");
    actions.className = "eval-actions";
    if (typeof result.trajectory_states_recorded === "number" && result.trajectory_states_recorded > 0) {
      const trajBtn = document.createElement("button");
      trajBtn.type = "button";
      trajBtn.className = "button outline";
      trajBtn.textContent = "Download Trajectory (JSON)";
      trajBtn.addEventListener("click", async () => {
        trajBtn.disabled = true;
        try {
          const data = await request(`./v1/submissions/${encodeURIComponent(sid)}/trajectory/${encodeURIComponent(result.episode_id)}`);
          const blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
          const url = URL.createObjectURL(blob);
          replayUrls.push(url);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${result.task_id || "task"}-${sid.slice(0, 8)}-trajectory.json`;
          link.click();
        } catch (err) {
          row.textContent = err.message;
        } finally {
          trajBtn.disabled = false;
        }
      });
      actions.append(trajBtn);
    }
    if (replay.state !== "ready") {
      if (actions.childNodes.length) box.append(actions);
      return;
    }
    if (Number.isFinite(replay.playback_speed) && Number.isFinite(replay.simulation_duration_seconds)) {
      const timing = document.createElement("p");
      const clock = Number.isFinite(replay.source_control_hz)
        ? ` · ${formatter.format(replay.source_control_hz)} Hz control` : "";
      timing.textContent = `${formatter.format(replay.simulation_duration_seconds)} s simulated · ${formatter.format(replay.playback_speed)}× playback${clock}`;
      box.append(timing);
    }
    const load = document.createElement("button");
    load.type = "button";
    load.className = "button outline";
    load.textContent = "Load replay";
    const save = document.createElement("button");
    save.type = "button";
    save.className = "button outline";
    save.textContent = "Download MP4";
    actions.prepend(load, save);
    box.append(actions);
    let download;
    function videoSource() {
      download ||= request(`./v1/submissions/${encodeURIComponent(sid)}/replays/${encodeURIComponent(result.episode_id)}`, undefined, true).then(blob => {
        if (!box.isConnected) return null;
        const src = URL.createObjectURL(blob);
        replayUrls.push(src);
        return src;
      }).catch(error => {
        download = null;
        throw error;
      });
      return download;
    }
    async function useVideo(button, onReady) {
      button.disabled = true;
      try {
        const src = await videoSource();
        if (src && box.isConnected) onReady(src);
      } catch (error) {
        row.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    }
    load.addEventListener("click", () => useVideo(load, src => {
        const video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.src = src;
        video.setAttribute("aria-label", replay.partial ? "Partial TaskView replay" : "TaskView replay");
        video.addEventListener("error", () => { row.textContent = "The replay could not be played in this browser."; });
        actions.before(video);
        load.remove();
    }));
    save.addEventListener("click", () => useVideo(save, src => {
      const link = document.createElement("a");
      link.href = src;
      link.download = `${result.task_id}-${replay.partial ? "partial-" : ""}replay.mp4`;
      link.click();
    }));
  }

  function awaitingResult(value) {
    return ["approved", "running", "stopping"].includes(value.status)
      || (value.status === "submitted" && !value.progress)
      || (value.results || []).some(r => ["queued", "rendering"].includes(r.replay?.state));
  }

  function showStatus(value) {
    renderProgress(value);
    const {progress, ...summary} = value;
    const fingerprint = JSON.stringify(summary);
    if (recentResult === fingerprint) return;
    recentResult = fingerprint;
    while (replayUrls.length) URL.revokeObjectURL(replayUrls.pop());
    const box = $("evaluation-result");
    box.replaceChildren();

    const headerBar = document.createElement("div");
    headerBar.className = "status-header-bar";
    const idLabel = document.createElement("strong");
    idLabel.textContent = "Submission #" + value.id;
    const badge = document.createElement("span");
    badge.className = "status-pill " + (value.status || "submitted");
    badge.textContent = value.status === "interrupted" && value.stop_requested ? "stopped" : value.status || "submitted";
    headerBar.append(idLabel, badge);
    if (value.can_stop) {
      const stop = document.createElement("button");
      stop.type = "button";
      stop.className = "button outline";
      stop.textContent = "Stop evaluation";
      stop.addEventListener("click", async () => {
        stop.disabled = true;
        monitorGeneration++;
        if (pollTimer) clearTimeout(pollTimer);
        try {
          const updated = await request(`./v1/submissions/${encodeURIComponent(value.id)}/stop`, {});
          showStatus(updated);
          if (awaitingResult(updated)) schedulePoll(value.id);
        } catch (error) {
          $("submit-feedback").textContent = error.message;
          stop.disabled = false;
          schedulePoll(value.id);
        }
      });
      headerBar.append(stop);
    }
    box.append(headerBar);
    const scope = value.manifest?.evaluation_scope;
    if (scope) {
      const label = document.createElement("p");
      label.className = "status-empty";
      label.textContent = scope.kind === "release" ? "Entire release task set" : `Single task · ${displayTaskId(scope.task_id)}`;
      box.append(label);
    }


    if (Array.isArray(value.stages) && value.stages.length) {
      const stepper = document.createElement("ul");
      stepper.className = "stage-stepper";
      value.stages.forEach((st, idx) => {
        const li = document.createElement("li");
        li.className = "stage-step " + (st.state || "pending");
        const dot = document.createElement("span");
        dot.className = "stage-dot";
        dot.textContent = st.state === "done" ? "✓" : st.state === "error" ? "!" : String(idx + 1);
        const copy = document.createElement("div");
        copy.className = "stage-copy";
        const title = document.createElement("strong");
        title.textContent = st.label;
        const detail = document.createElement("span");
        detail.textContent = st.detail || "";
        copy.append(title, detail);
        li.append(dot, copy);
        stepper.append(li);
      });
      box.append(stepper);
    }

    if (value.error_detail) {
      const errP = document.createElement("p");
      errP.style.color = "#b91c1c";
      errP.style.fontWeight = "600";
      errP.style.fontSize = "0.83rem";
      errP.textContent = value.error_detail;
      box.append(errP);
    }

    const results = value.results || [];
    results.forEach(r => {
      const tel = document.createElement("div");
      tel.className = "telemetry-box";

      const metaHead = document.createElement("strong");
      metaHead.textContent = r.api_probe ? "Model API test · Sample response" : `Episode ${r.index + 1} · ${displayTaskId(r.task_id || scope?.task_id) || "Task"} (${r.level || "L1"}) · ${
        r.verifier_confirmed ? "Verifier Confirmed ✓" : r.rollout_result
      }`;
      tel.append(metaHead);

      if (r.wire_protocol) {
        const proto = document.createElement("p");
        proto.textContent = `Protocol: ${r.wire_protocol} · Latency: ${r.latency_ms} ms · Model: ${r.model_echo || ""}`;
        tel.append(proto);
      }

      if (r.model_reasoning) {
        const reasonTitle = document.createElement("strong");
        reasonTitle.textContent = "Model Embodied Reasoning:";
        const reasonP = document.createElement("p");
        reasonP.textContent = r.model_reasoning;
        tel.append(reasonTitle, reasonP);
      }

      if (Array.isArray(r.parsed_action)) {
        const actTitle = document.createElement("strong");
        actTitle.textContent = r.api_probe ? "Proposed action targets" : "Robot action targets";
        const actCode = document.createElement("code");
        actCode.textContent = JSON.stringify({ targets: r.parsed_action });
        tel.append(actTitle, actCode);
      } else {
        const summaryP = document.createElement("p");
        summaryP.textContent = `Result: ${r.rollout_result} · ${
          r.success_score === null || r.success_score === undefined ? "No score" : "Score " + r.success_score
        }`;
        tel.append(summaryP);
        const reason = {
          client_idle_timeout: "The simulator did not receive client activity before the idle lease expired.",
          simulation_deadline: "The task reached its simulation time limit.",
          agent_gave_up: "The policy ended the episode with give_up."
        }[r.reason];
        if (reason) {
          const note = document.createElement("p");
          note.textContent = reason;
          tel.append(note);
        }
      }

      if (r.replay) renderReplay(tel, value.id, r);
      box.append(tel);
    });

    if (!results.length && !value.error_detail && !value.progress) {
      const p = document.createElement("p");
      p.className = "status-empty";
      p.textContent =
        value.status === "running"
          ? value.evaluation_track === "api_probe" ? "Waiting for a response to the sample prompt…" : "The official evaluator is running…"
          : value.status === "submitted"
          ? "Submission registered. Configuring model connection…"
          : "Waiting for official worker…";
      box.append(p);
    }

    const custom = !value.read_only && (value.manifest?.execution === "remote" || value.evaluation_track === "client_session") && !$("client-sdk-guide");
    $("policy-next").hidden = !custom;
    if (custom) {
      const origin = clientEndpoint;
      $("policy-command").textContent = `EMBODIVERSE_ACCESS_TOKEN="<YOUR_TOKEN>" python -m embodiverse_client --endpoint "${origin}" run-session ${value.id} --policy examples.policy:Policy`;
      const demoBtn = $("run-demo-session");
      if (demoBtn) {
        demoBtn.hidden = ["completed", "interrupted"].includes(value.status);
        demoBtn.disabled = false;
        demoBtn.onclick = async () => {
          demoBtn.disabled = true;
          $("submit-feedback").textContent = "Launching WebSocket client session rollout (waiting for warmup + stepping policy)…";
          try {
            const updated = await request(`./v1/submissions/${encodeURIComponent(value.id)}/session/demo`, {});
            showStatus(updated);
            schedulePoll(value.id, 900);
          } catch (err) {
            $("submit-feedback").textContent = err.message;
            demoBtn.disabled = false;
          }
        };
      }
      const copyBtn = $("copy-policy-cmd");
      if (copyBtn) {
        copyBtn.onclick = () => {
          navigator.clipboard?.writeText($("policy-command").textContent);
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => { copyBtn.textContent = "Copy CLI Command"; }, 1800);
        };
      }
    }
  }

  function schedulePoll(sid, delay = 3000) {
    if (pollTimer) clearTimeout(pollTimer);
    const generation = monitorGeneration;
    pollTimer = setTimeout(async () => {
      try {
        const latest = await request(`./v1/submissions/${encodeURIComponent(sid)}`);
        if (generation !== monitorGeneration) return;
        pollFailures = 0;
        showStatus(latest);
        if (awaitingResult(latest)) {
          schedulePoll(sid, latest.evaluation_track === "client_session" ? 1200 : latest.status === "approved" ? 6000 : 3000);
        } else if (latest.status === "completed") {
          $("submit-feedback").textContent = latest.evaluation_track === "api_probe"
            ? "API test passed. The model returned eight numeric targets."
            : "The evaluation completed. See the task result and score below.";
        } else if (latest.status === "interrupted") {
          $("submit-feedback").textContent = latest.stop_requested
            ? "Evaluation stopped. See any retained replay below."
            : latest.evaluation_track === "api_probe"
            ? "API test interrupted. See the connection details below."
            : "Evaluation interrupted. See the submission status below.";
        }
      } catch {
        if (generation !== monitorGeneration) return;
        $("submit-feedback").textContent = "Progress connection interrupted. Reconnecting…";
        pollFailures++;
        schedulePoll(sid, Math.min(30000, 3000 * 2 ** Math.min(pollFailures, 4)));
      }
    }, document.hidden ? Math.max(delay, 12000) : delay);
  }

  $("eval-form").addEventListener("submit", async e => {
    e.preventDefault();
    if (track !== "model_api") return;
    if (!ready || busy) return;
    let normalizedUrl;
    const openModelApi = track === "model_api" ? releaseCatalog?.model_api : null;
    if (track === "model_api") {
      let u;
      try {
        u = new URL($("model-url").value.trim());
      } catch {
        $("submit-feedback").textContent = "Enter a valid model API URL, for example https://your-model-server.example/v1.";
        return;
      }
      if (u.protocol !== "https:" || u.username || u.password || /[?#]/.test(u.href)) {
        $("submit-feedback").textContent = "Use an HTTPS model API URL without credentials or query parameters.";
        return;
      }
      normalizedUrl = u.href.replace(/\/+$/, "");
      if (!$("model-id").value.trim() || !$("model-key").value.trim()) {
        $("submit-feedback").textContent = "Enter the model ID and API key for this endpoint.";
        return;
      }
      $("model-url").value = normalizedUrl;
    }
    busy = true;
    controls();
    if (!pending) {
      monitorGeneration++;
      pollFailures = 0;
      modelConnectionError = "";
      const modelRev = $("eval-revision").value.trim() || (track === "model_api" ? $("model-id").value.trim() : "v1");
      const scoped = !!releaseCatalog && (serviceMode === "replay_pilot" || track === "remote");
      const relId = releaseCatalog?.id || ($("eval-release").value || "ev-l1-official-v1").trim();
      const scope = $("eval-scope").value === "release"
        ? {kind: "release"}
        : {kind: "single", task_id: $("eval-task").value || "E001-T301"};
      pending = {
        request_id: crypto.randomUUID(),
        manifest: {
          benchmark_release: relId,
          policy_name: track === "model_api" ? "official-codex-mcp" : ($("eval-policy").value.trim() || "local-vla-policy"),
          model_revision: modelRev,
          code_revision:
            track === "model_api" ? "official-profile-assigned-by-release" : ($("eval-code").value.trim() || "v1.0.0"),
          execution: track,
          ...(scoped ? {evaluation_scope: scope} : {}),
          protocol_version: "ev-remote-v1",
          terms_version: "ev-evaluation-preview-v1",
          terms_accepted: $("eval-consent").checked
        }
      };
      $("manifest-fields").disabled = true;
      renderScope();
      document.querySelectorAll(".eval-tabs button").forEach(b => (b.disabled = true));
      $("eval-new").hidden = false;
    }
    $("request-reference").textContent = "Request reference: " + pending.request_id;
    $("submit-feedback").textContent = "Submitting…";
    try {
      if (!submissionId) {
        const value = await request("./v1/submissions", pending);
        submissionId = value.id;
        $("status-id").value = submissionId;
        if (serviceMode === "replay_pilot") sessionStorage.setItem("ev-last-submission", submissionId);
        showStatus(value);
      }
      if (track === "model_api") {
        await request(`./v1/submissions/${encodeURIComponent(submissionId)}/model`, {
          base_url: normalizedUrl,
          model: $("model-id").value.trim(),
          api_key: $("model-key").value.trim(),
          ...(openModelApi ? {
            protocol: $("model-protocol").value,
            data_consent: $("model-data-consent").checked ? openModelApi.data_consent_version : ""
          } : {})
        });
      }
      $("model-key").value = "";
      $("submit-feedback").textContent = "Submission received. Follow its progress below.";
      const current = await request(`./v1/submissions/${encodeURIComponent(submissionId)}`);
      showStatus(current);
      schedulePoll(submissionId);
    } catch (error) {
      if (submissionId && serviceMode === "replay_pilot" && track === "model_api") {
        modelConnectionError = error.message;
        try {
          const status = await request(`./v1/submissions/${encodeURIComponent(submissionId)}`);
          showStatus(status);
          if (awaitingResult(status)) schedulePoll(submissionId);
        } catch {
          // Keep the last confirmed progress visible.
        }
      }
      $("submit-feedback").textContent = error.message;
    } finally {
      busy = false;
      controls();
    }
  });

  $("eval-new").addEventListener("click", () => {
    if (busy) return;
    if (pollTimer) clearTimeout(pollTimer);
    monitorGeneration++;
    pending = null;
    submissionId = null;
    sessionStorage.removeItem("ev-last-submission");
    sessionStorage.removeItem("ev-sdk-view");
    sdkView = null;
    modelConnectionError = "";
    pollFailures = 0;
    $("manifest-fields").disabled = false;
    renderScope();
    document.querySelectorAll(".eval-tabs button").forEach(b => (b.disabled = false));
    $("model-key").value = "";
    $("model-data-consent").checked = false;
    $("submit-feedback").textContent = "";
    $("request-reference").textContent = "";
    $("eval-new").hidden = true;
  });

  $("status-form").addEventListener("submit", async e => {
    e.preventDefault();
    if (busy || !ready) return;
    busy = true;
    controls();
    try {
      if (pollTimer) clearTimeout(pollTimer);
      monitorGeneration++;
      modelConnectionError = "";
      pollFailures = 0;
      const sid = $("status-id").value.trim();
      const st = await request(`./v1/submissions/${encodeURIComponent(sid)}`);
      if (serviceMode === "replay_pilot") sessionStorage.setItem("ev-last-submission", sid);
      showStatus(st);
      if (awaitingResult(st)) schedulePoll(sid);
    } catch (error) {
      recentResult = "";
      $("eval-progress").hidden = true;
      $("policy-next").hidden = true;
      $("evaluation-result").textContent = error.message;
    } finally {
      busy = false;
      controls();
    }
  });

  async function service() {
    let message = "Evaluation service unreachable. Check the portal connection and retry.";
    ready = false;
    serviceMode = "offline";
    portalSignIn.hidden = true;
    controls();
    $("service-retry").disabled = true;
    $("service-state").textContent = "Connecting to evaluation service…";
    if (location.protocol === "file:") {
      message = "Use a local HTTP server to preview this page and connect the evaluation API.";
    } else {
      try {
        const options = {
          cache: "no-store",
          credentials: "same-origin",
          redirect: "error",
          signal: AbortSignal.timeout(45000)
        };
        let response = await fetch("./evaluation-bootstrap", options);
        if (response.status === 404) response = await fetch("./evaluation-service", options);
        const type = response.headers.get("Content-Type") || "";
        if (response.status === 401) {
          portalSignIn.hidden = false;
          message = "Sign in with your portal access token to run an evaluation.";
        } else if (response.status === 403) {
          message = "This portal address cannot access the evaluation service. Open the original portal link and sign in again.";
        } else if (response.ok && type.includes("application/json")) {
          const config = await response.json();
          ready = config.configured === true;
          serviceMode = config.mode || (ready ? "upstream" : "offline");
          const fallbackRelease = serviceMode !== "replay_pilot" && Array.isArray(window.EMBODIVERSE_TASKS) ? {
            id: config.default_release || "ev-l1-official-v1",
            tasks: window.EMBODIVERSE_TASKS.map(t => ({id: t.id, title: t.title, episode_count: 1, levels: ["L1"]}))
          } : null;
          setCatalog(config.release || fallbackRelease);
          if (serviceMode === "replay_pilot" && !releaseCatalog) ready = false;
          webSession = config.web_session === true;
          const explicit = serviceMode === "replay_pilot" && !config.default_token && !webSession;
          $("pilot-access").hidden = !explicit;
          $("pilot-token").disabled = !explicit;
          $("pilot-token").required = explicit;
          if (config.default_token && !$("eval-token").dataset.changed) $("eval-token").value = config.default_token;
          if (config.default_release && !$("eval-release").dataset.changed) $("eval-release").value = config.default_release;
          message = !ready ? "Evaluation is unavailable on this portal."
            : serviceMode === "embedded_live" ? "Model API test ready · Sample prompt and output check"
            : serviceMode === "replay_pilot" ? "Harbor task evaluation ready" : "Official evaluation intake ready";
        } else if (response.ok && type.includes("text/html")) {
          const html = await response.text();
          portalSignIn.hidden = !html.includes('id="gate-form"');
          message = !portalSignIn.hidden
            ? "Your portal session needs to be unlocked. Sign in with your portal access token."
            : "This address serves the site without an evaluation backend. Open the running evaluation portal.";
        }
      } catch {
        // Keep the connection error visible and allow a retry.
      }
    }
    $("service-state").textContent = message;
    $("service-state").classList.toggle("offline", !ready);
    $("service-retry").hidden = ready || location.protocol === "file:";
    $("service-retry").disabled = false;
    changeTrack(track);
    controls();
    const linked = location.hash.startsWith("#evaluate?");
    if (ready && serviceMode === "replay_pilot" && (linked || !pending)) {
      try {
        if (linked) {
          const params = new URLSearchParams(location.hash.slice("#evaluate?".length));
          const id = params.get("submission") || "";
          const code = params.get("view") || "";
          if (/^[a-f0-9]{32}$/.test(id) && /^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(code)) {
            sdkView = {id, code};
            sessionStorage.setItem("ev-sdk-view", JSON.stringify(sdkView));
          }
          history.replaceState(null, "", location.pathname + location.search + "#evaluate");
          $("evaluate").scrollIntoView();
        } else {
          sdkView = JSON.parse(sessionStorage.getItem("ev-sdk-view") || "null");
        }
      } catch {
        // The open tab can still display a linked run if session storage is unavailable.
      }
      const saved = sessionStorage.getItem("ev-last-submission");
      const sid = (linked && sdkView?.id) || $("status-id").value || saved || sdkView?.id || "";
      if (/^[a-f0-9]{32}$/.test(sid) && (webSession || accessToken())) {
        $("status-id").value = sid;
        $("status-form").requestSubmit();
      }
    }
  }

  function portalToken(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    if (!/^https?:\/\//i.test(text)) return text;
    try {
      const link = new URL(text);
      if (![location.origin, clientEndpoint].includes(link.origin) || !link.hash.startsWith("#token=")) return "";
      return decodeURIComponent(link.hash.slice(7)).trim();
    } catch {
      return "";
    }
  }

  let portalLoginBusy = false;
  portalSignIn.addEventListener("submit", async event => {
    event.preventDefault();
    const tokenField = $("portal-access-token");
    if (portalLoginBusy) return;
    const token = portalToken(tokenField.value);
    const feedback = $("portal-sign-in-feedback");
    if (!token) {
      feedback.textContent = "Enter your portal access token or paste the original shared portal link.";
      return;
    }
    const button = $("portal-sign-in-button");
    portalLoginBusy = true;
    button.disabled = true;
    feedback.textContent = "Signing in…";
    try {
      const response = await fetch("./api/portal-session", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({token}),
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal: AbortSignal.timeout(45000)
      });
      if (response.status === 403) {
        feedback.textContent = "The portal access token was not accepted.";
      } else if (response.ok) {
        tokenField.value = "";
        feedback.textContent = "";
        await service();
      } else {
        feedback.textContent = "Could not sign in to the evaluation portal. Try again.";
      }
    } catch {
      feedback.textContent = "Could not reach the evaluation portal. Try again.";
    } finally {
      portalLoginBusy = false;
      button.disabled = false;
    }
  });

  document.querySelector(".eval-tabs").addEventListener("keydown", event => {
    const tabs = [...document.querySelectorAll("[data-eval-track]")];
    if (busy || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    changeTrack(tabs[next].dataset.evalTrack); tabs[next].focus();
  });
  changeTrack(location.hash === "#client-sdk" ? "remote" : "model_api");
  window.addEventListener("hashchange", () => {
    if (location.hash.startsWith("#token=")) startPortal();
    if (location.hash === "#client-sdk") changeTrack("remote");
    if (location.hash.startsWith("#evaluate?")) service();
  });
  $("service-retry").addEventListener("click", service);
  ["eval-token", "eval-release"].forEach(id => $(id).addEventListener("input", () => { $(id).dataset.changed = "true"; }));
  async function startPortal() {
    const linked = location.hash.startsWith("#token=");
    const token = linked ? portalToken(location.href) : "";
    // Consume the fragment in memory; retain no access token in URLs or storage.
    if (linked) history.replaceState(null, "", location.pathname + location.search + "#evaluate");
    await service();
    if (linked && !ready) {
      portalSignIn.hidden = false;
      if (token) {
        $("portal-access-token").value = token;
        portalSignIn.requestSubmit();
      } else {
        $("portal-sign-in-feedback").textContent = "The shared link does not contain a valid access token.";
      }
    }
  }
  startPortal();
})();
