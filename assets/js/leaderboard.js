"use strict";
(() => {
  const benchmark = document.body.dataset.leaderboard;
  const summaryOnly = ["100", "500", "disruptions"].includes(benchmark);
  const data = summaryOnly ? window["EMBODIVERSE_" + benchmark.toUpperCase() + "_RESULTS"] : window.EMBODIVERSE_RESULTS;
  if (!data) return;

  const find = id => document.getElementById(id);
  const conditions = window.EV_CONDITIONS;
  const companies = window.EV_COMPANIES;
  const systems = Object.keys(data.baselines);
  // Model colors shared by Figures 6–8 in the paper.
  const modelColors = {
    astra: "#5b987c",
    opus: "#c57760",
    deepseek: "#6c81c4",
    glm: "#9279ae",
    gemini: "#507da8",
    grok: "#5f646b"
  };
  const levels = data.levels || [
    { label: "L1", opacity: 1 },
    { label: "L2", opacity: 0.76 },
    { label: "L3", opacity: 0.56 }
  ];

  // EmbodiVerse, Figure 6: pooled L1–L3 episode summaries.
  const resourceStats = summaryOnly ? (data.resourceStats || []) : [
    { system: "astra", simulationTime: 254.43, apiCost: 51.62, toolCalls: [28.7, 19.1, 8.5, 42.0, 1.8] },
    { system: "opus", simulationTime: 238.89, apiCost: 22.04, toolCalls: [33.6, 28.2, 22.2, 9.2, 6.8] },
    { system: "deepseek", simulationTime: 380.14, apiCost: 6.69, toolCalls: [36.9, 39.9, 11.6, 5.7, 5.9] },
    { system: "glm", simulationTime: 444.18, apiCost: 4.98, toolCalls: [52.6, 27.8, 8.5, 5.7, 5.3] }
  ];
  // Figure-level percentages; task counts and per-task records retain their source values.
  const reportedRates = {
    "general": {
      "astra": 29.7,
      "opus": 29.4,
      "deepseek": 6.1,
      "glm": 3.4
    },
    "L1": {
      "astra": 29.2,
      "opus": 28.6,
      "deepseek": 6.8,
      "glm": 4.0
    },
    "L2": {
      "astra": 34.5,
      "opus": 35.7,
      "deepseek": 4.8,
      "glm": 1.2
    },
    "L3": {
      "astra": 25.0,
      "opus": 25.0,
      "deepseek": 0.0,
      "glm": 0.0
    }
  };
  const toolCategories = [
    { label: "Act", color: "#8daac6" },
    { label: "Read image", color: "#94bcaa" },
    { label: "Run code", color: "#d9a798" },
    { label: "Read file", color: "#b8a8ca" },
    { label: "Other", color: "#dde1e4" }
  ].map((category, index) => ({ ...category, label: data.toolCategories?.[index] || category.label }));

  function element(tag, className, content = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = content;
    return node;
  }

  const cohorts = summaryOnly ? {} : Object.fromEntries(Object.keys(conditions).map(condition => {
    const completed = data.records.filter(record => record.condition === condition &&
      record.state === "done" && ["success", "failure"].includes(record.outcome));
    const tasksBySystem = systems.map(system =>
      new Set(completed.filter(record => record.baseline === system).map(record => record.task))
    );
    const shared = [...(tasksBySystem[0] ?? [])].filter(task => tasksBySystem.every(set => set.has(task)));
    const sharedTasks = new Set(shared);
    return [condition, {
      level: condition.split("-")[0],
      tasks: shared,
      successes: completed.filter(record => record.outcome === "success" && sharedTasks.has(record.task))
    }];
  }));

  function summarize(selected, domain = "") {
    const denominators = selected.flatMap(cohort => cohort.tasks).filter(task => !domain || data.taskDomains[task] === domain);
    const successes = selected.flatMap(cohort => cohort.successes).filter(record => !domain || data.taskDomains[record.task] === domain);
    return {
      count: denominators.length,
      successes: Object.fromEntries(systems.map(system => [
        system, successes.filter(record => record.baseline === system).length
      ]))
    };
  }

  function measurement(summary, system) {
    return { successes: summary.successes[system], count: summary.count, reportedRate: summary.reportedRates?.[system] };
  }

  function rate({ successes, count, reportedRate }) {
    return reportedRate ?? (count ? 100 * successes / count : 0);
  }

  function formatRate(metric, decimals) {
    return metric.count || Number.isFinite(metric.reportedRate) ? rate(metric).toFixed(decimals) + "%" : "—";
  }

  const successRateCeiling = 100;

  function modelColor(system) {
    const company = data.baselines[system].company || system;
    return modelColors[company] || companies[company]?.color || "var(--accent)";
  }

  function horizontalBars(series, ceiling) {
    const plot = element("div", "horizontal-bars");
    for (const { label, color, amount, value, description, opacity = 1 } of series) {
      const bar = element("div", label ? "chart-bar" : "chart-bar chart-bar-unlabeled");
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", description);
      bar.title = description;

      const barPlot = element("span", "chart-bar-plot");
      barPlot.style.setProperty("--bar-length", `${100 * amount / ceiling}%`);
      const fill = element("span", "chart-bar-fill");
      fill.style.backgroundColor = color;
      fill.style.opacity = opacity;
      barPlot.append(fill, element("span", "chart-bar-value", value));
      if (label) bar.append(element("span", "chart-bar-label", label));
      bar.append(barPlot);
      plot.append(bar);
    }
    return plot;
  }

  function successBars(series, ceiling, decimals = 1) {
    const bars = series.map(({ name, metric, ...bar }) => {
      const value = formatRate(metric, decimals);
      const description = summaryOnly ? `${name}: ${value}` : metric.count ?
        `${name}: ${value} (${metric.successes} / ${metric.count})` :
        `${name}: no shared completed tasks`;
      return { ...bar, amount: rate(metric), value, description };
    });
    return horizontalBars(bars, ceiling);
  }

  function modelIdentity(system, rank) {
    const model = data.baselines[system];
    const identity = element("div", "model-identity");
    const modelName = element("div", "ranking-name");
    modelName.append(
      element("strong", "", model.name),
      element("span", "system-meta", model.harness)
    );
    if (rank !== undefined) {
      const number = element("span", "chart-rank", String(rank).padStart(2, "0"));
      number.setAttribute("aria-label", `Rank ${rank}`);
      identity.append(number);
    }
    identity.append(window.EVBrandLogo(model.company || system), modelName);
    return identity;
  }

  function renderRanking(rows, byLevel, general) {
    const ranking = find("home-ranking");
    const ceiling = successRateCeiling;
    const showTotal = benchmark !== "100" && benchmark !== "500";
    find("home-ranking-scale").textContent = `Scale 0–${ceiling}%`;

    ranking.replaceChildren();
    rows.forEach(({ system, metric, color }, index) => {
      const model = data.baselines[system];
      const card = element("div", "model-chart-row ranking-model");
      if (!showTotal) card.classList.add("ranking-model-single");

      const series = general ? levels.map(level => ({
        ...level, color, name: `${model.name} · ${level.name || level.label}`, metric: measurement(byLevel[level.label], system)
      })) : [{
        label: "", name: model.name, color, metric
      }];

      card.append(modelIdentity(system, index + 1), successBars(series, ceiling));
      if (showTotal) {
        const footer = element("div", "ranking-total");
        const score = element("span", "rate", general || summaryOnly ? formatRate(metric, 1) : `${metric.successes} / ${metric.count}`);
        footer.append(element("span", "", general || summaryOnly ? "Overall" : "Successes"), score);
        if (general && !summaryOnly) score.title = `${metric.successes} / ${metric.count} shared task–condition pairs`;
        card.append(footer);
      }
      ranking.append(card);
    });
  }

  let standingsSort = { key: "overall", descending: true };
  let standingsState;
  const resourcesBySystem = new Map(resourceStats.map(stats => [stats.system, stats]));
  const resourceColumns = [
    ["simulationTime", value => `${value.toFixed(2)} s`],
    ["apiCost", value => `$${value.toFixed(2)}`]
  ].filter(([key]) => document.querySelector('[data-standings-sort="' + key + '"]'));
  const resourceSortKeys = new Set(["simulationTime", "apiCost"]);

  function nextSortDescending(key) {
    return key === standingsSort.key ? !standingsSort.descending : !resourceSortKeys.has(key);
  }

  function renderStandings(rows, byLevel, general) {
    const body = find("standings-body");
    if (!body) return;
    standingsState = { rows, byLevel, general };
    if (!general && levels.some(level => level.label === standingsSort.key)) {
      standingsSort = { key: "overall", descending: true };
    }
    const numericValue = row => {
      if (standingsSort.key === "successes") return row.metric.successes;
      if (standingsSort.key === "overall") return rate(row.metric);
      if (resourceSortKeys.has(standingsSort.key)) {
        const value = resourcesBySystem.get(row.system)?.[standingsSort.key];
        return Number.isFinite(value) ? value : null;
      }
      return rate(measurement(byLevel[standingsSort.key], row.system));
    };
    const ranked = rows.map((row, index) => ({ ...row, rank: index + 1 }));
    ranked.sort((a, b) => {
      const first = numericValue(a), second = numericValue(b);
      if (first === null || second === null) {
        return first === second ? a.rank - b.rank : first === null ? 1 : -1;
      }
      return (standingsSort.descending ? -1 : 1) * (first - second) || a.rank - b.rank;
    });
    body.replaceChildren();
    for (const { system, metric, rank } of ranked) {
      const model = data.baselines[system];
      const row = element("tr", "");
      row.dataset.system = system;
      const name = element("th", "standings-model");
      name.scope = "row";
      const label = element("span", "standings-model-link");
      label.append(window.EVBrandLogo(model.company || system), element("span", "", model.name));
      name.append(label);
      const effort = element("td", "");
      effort.append(element("span", "standings-effort", {
        xhigh: "XHigh", max: "Max", high: "High", medium: "Medium", low: "Low"
      }[model.effort] || model.effort || "—"));
      row.append(element("td", "standings-rank", String(rank)), name,
        element("td", "standings-harness", model.harness), effort);
      row.append(element("td", "standings-number standings-score", formatRate(metric, 1)));
      for (const level of summaryOnly && !general ? [] : levels) {
        const cell = element("td", "standings-number", formatRate(measurement(byLevel[level.label], system), 1));
        cell.hidden = !general;
        row.append(cell);
      }
      if (!summaryOnly) row.append(element("td", "standings-number standings-count", `${metric.successes} / ${metric.count}`));
      const resources = resourcesBySystem.get(system);
      for (const [key, format] of resourceColumns) {
        const value = resources?.[key];
        const cell = element("td", "standings-number", Number.isFinite(value) ? format(value) : "—");
        cell.dataset.resource = key;
        row.append(cell);
      }
      body.append(row);
    }
    document.querySelectorAll("[data-standings-level]").forEach(cell => { cell.hidden = !general; });
    document.querySelectorAll("[data-standings-sort]").forEach(button => {
      const active = button.dataset.standingsSort === standingsSort.key;
      const direction = standingsSort.descending ? "descending" : "ascending";
      button.closest("th").setAttribute("aria-sort", active ? direction : "none");
      button.querySelector("span").textContent = active && !standingsSort.descending ? "▲" : "▼";
      button.setAttribute("aria-label", `Sort by ${button.childNodes[0].textContent.trim()} ${nextSortDescending(button.dataset.standingsSort) ? "descending" : "ascending"}`);
    });
  }

  document.querySelectorAll("[data-standings-sort]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.standingsSort;
      standingsSort = { key, descending: nextSortDescending(key) };
      const { rows, byLevel, general } = standingsState;
      renderStandings(rows, byLevel, general);
    });
  });

  function renderDomains(selected, rows) {
    const domains = window.EV_DOMAINS.map(domain => ({
      label: domain.prefix,
      name: `${domain.prefix} · ${domain.label}`,
      summary: summarize(selected, domain.prefix)
    }));
    const byModel = rows.map(({ system, color }) => ({
      system,
      series: domains.map(({ label, name, summary }, index) => ({
        label,
        name: `${data.baselines[system].name} · ${name}`,
        color,
        opacity: 1 - index * 0.11,
        metric: measurement(summary, system)
      }))
    }));
    const ceiling = successRateCeiling;
    find("home-domain-cond").textContent = `L1–L3 pooled · Scale 0–${ceiling}%`;

    const chart = find("home-domain-chart");
    chart.replaceChildren();
    for (const { system, series } of byModel) {
      const row = element("div", "model-chart-row taxonomy-model");
      row.append(modelIdentity(system), successBars(series, ceiling, 0));
      chart.append(row);
    }
  }

  function renderResourceMetric(target, key, ceiling, format, unit) {
    const chart = find(target);
    for (const stats of resourceStats) {
      const { system } = stats;
      const amount = stats[key];
      const value = format(amount.toFixed(2));
      const row = element("div", "model-chart-row resource-model");
      row.append(modelIdentity(system), horizontalBars([{
        color: modelColor(system),
        amount,
        value,
        description: `${data.baselines[system].name}: ${amount.toFixed(2)} ${unit}`
      }], ceiling));
      chart.append(row);
    }
  }

  function renderToolCalls() {
    const chart = find("tool-call-chart");
    for (const { system, toolCalls } of resourceStats) {
      const row = element("div", "model-chart-row resource-model");
      const composition = element("div", "tool-composition");
      const stack = element("div", "tool-call-stack");
      stack.setAttribute("aria-hidden", "true");
      const breakdown = element("ul", "tool-call-breakdown");
      toolCategories.forEach(({ label, color }, index) => {
        const share = toolCalls[index];
        const value = `${share.toFixed(1)}%`;
        const segment = element("span", "tool-call-segment");
        segment.style.flexGrow = share;
        segment.style.backgroundColor = color;
        segment.title = `${label}: ${value}`;
        stack.append(segment);

        const item = element("li", "tool-call-share");
        const swatch = element("span", "tool-call-swatch");
        swatch.style.backgroundColor = color;
        item.append(swatch, element("span", "", label), element("strong", "", value));
        breakdown.append(item);
      });
      composition.append(stack, breakdown);
      row.append(modelIdentity(system), composition);
      chart.append(row);
    }
  }

  const allCohorts = Object.values(cohorts);
  const allResults = summarize(allCohorts);

  function rankedModels(summary, limit = 5) {
    return systems.map(system => ({
      system,
      color: modelColor(system),
      metric: measurement(summary, system)
    }))
      .sort((a, b) => rate(b.metric) - rate(a.metric) || a.system.localeCompare(b.system))
      .slice(0, limit);
  }

  function renderHomeBoard(condition) {
    const general = condition === "general";
    const selected = general ? allCohorts : [cohorts[condition]];
    const summary = {
      ...(general ? allResults : summarize(selected)),
      reportedRates: general ? reportedRates.general : condition === "L1" ? reportedRates.L1 : undefined
    };
    const byLevel = Object.fromEntries(levels.map(level => [
      level.label, {
        ...summarize(selected.filter(cohort => cohort.level === level.label)),
        reportedRates: general || condition === "L1" ? reportedRates[level.label] : undefined
      }
    ]));
    const rows = rankedModels(summary);

    find("home-cond-label").textContent = general ? "Success Rate by Level" :
      `${condition} · ${conditions[condition].title}`;
    find("home-pool-note").hidden = !general;

    renderRanking(rows, byLevel, general);
    renderStandings(rankedModels(summary, systems.length), byLevel, general);
  }

  const url = new URL(window.location.href);
  if (url.searchParams.has("condition")) {
    url.searchParams.delete("condition");
    window.history.replaceState(null, "", url);
  }
  if (summaryOnly) {
    const summary = {
      count: null,
      successes: Object.fromEntries(systems.map(system => [system, null])),
      reportedRates: data.successRates
    };
    const rows = rankedModels(summary, systems.length);
    const grouped = Boolean(data.conditionRates);
    const byLevel = grouped ? Object.fromEntries(levels.map(level => [level.label, {
      count: null,
      successes: summary.successes,
      reportedRates: data.conditionRates[level.label]
    }])) : {};
    find("home-cond-label").textContent = "Success Rate";
    renderRanking(rows, byLevel, grouped);
    renderStandings(rows, byLevel, grouped);
  } else {
    renderHomeBoard("general");
    renderDomains(allCohorts, rankedModels(allResults));
  }
  if (find("simulation-time-chart")) renderResourceMetric("simulation-time-chart", "simulationTime", 600, value => `${value} s`, "seconds per episode");
  if (find("api-cost-chart")) renderResourceMetric("api-cost-chart", "apiCost", 75, value => `$${value}`, "USD per episode");
  if (find("tool-call-chart")) renderToolCalls();


})();
