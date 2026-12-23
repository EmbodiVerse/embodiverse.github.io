"use strict";

window.EV_COMPANIES = {
  opus: {
    name: "Anthropic",
    logo: "./media/images/companies/anthropic.png",
    color: "#d97757",
    bg: "rgba(217, 119, 87, 0.14)"
  },
  astra: {
    name: "OpenAI",
    logo: "./media/images/companies/openai.png",
    color: "#10a37f",
    bg: "rgba(16, 163, 127, 0.14)"
  },
  deepseek: {
    name: "DeepSeek",
    logo: "./media/images/companies/deepseek.ico",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.14)"
  },
  glm: {
    name: "Z.ai",
    logo: "./media/images/companies/zai.svg",
    color: "#bd451c",
    bg: "rgba(189, 69, 28, 0.14)"
  },
  gemini: {
    name: "Google Gemini",
    logo: "./media/images/companies/gemini-f56df33f86dc.svg",
    color: "#0e8f99",
    bg: "rgba(14, 143, 153, 0.14)"
  },
  grok: {
    name: "Grok",
    logo: "./media/images/companies/grok-c3db0dfaf760.svg",
    color: "#5f6368",
    bg: "rgba(95, 99, 104, 0.14)"
  },
  qwen: {
    name: "Qwen",
    logo: "./media/images/companies/qwen-5bd37a2a98f3.svg",
    color: "#082dff",
    bg: "rgba(8, 45, 255, 0.14)"
  }
};

window.EV_DOMAINS = [
  { prefix: "E1", id: "research", label: "Research", short: "E1 · Research", color: "#bd451c" },
  { prefix: "E2", id: "industry", label: "Industry", short: "E2 · Industry", color: "#3b82f6" },
  { prefix: "E3", id: "agriculture", label: "Agriculture", short: "E3 · Agriculture", color: "#10b981" },
  { prefix: "E4", id: "service", label: "Service", short: "E4 · Service", color: "#f59e0b" },
  { prefix: "E5", id: "specialized", label: "Specialized", short: "E5 · Specialized", color: "#df8c28" }
];

window.EV_CONDITIONS = {
  "L1":    { group: "L1 · Nominal", title: "Nominal Standard", desc: "Full nominal robot model, clean sensors, and nominal actuation" },
  "L2-E1": { group: "L2-E · Execution", title: "Execution Shift I", desc: "Actuation perturbation & joint gain/torque shift" },
  "L2-E2": { group: "L2-E · Execution", title: "Execution Shift II", desc: "Severe control delay or actuator degradation" },
  "L2-M1": { group: "L2-M · Model", title: "Model Adaptation", desc: "Withheld URDF/kinematic priors; requires online adaptation" },
  "L2-O1": { group: "L2-O · Observation", title: "Observation Shift O1", desc: "Camera viewpoint & lighting variation" },
  "L2-O2": { group: "L2-O · Observation", title: "Observation Shift O2", desc: "Sensor noise & partial visual degradation" },
  "L2-O4": { group: "L2-O · Observation", title: "Observation Shift O4", desc: "Telemetry dropout & delayed state feedback" },
  "L2-O5": { group: "L2-O · Observation", title: "Observation Shift O5", desc: "Camera occlusion & restricted field of view" },
  "L2-O6": { group: "L2-O · Observation", title: "Observation Shift O6", desc: "Multi-sensor calibration perturbation" },
  "L3-ME": { group: "L3 · Compound", title: "Model + Execution", desc: "Simultaneous model uncertainty and actuation shift" },
  "L3-MO": { group: "L3 · Compound", title: "Model + Observation", desc: "Simultaneous model uncertainty and observation degradation" },
  "L3-OE": { group: "L3 · Compound", title: "Observation + Execution", desc: "Simultaneous sensor degradation and actuation shift" }
};

window.EVBrandLogo = function (id) {
  const company = window.EV_COMPANIES[id];
  const frame = document.createElement("span");
  frame.className = "company-logo";
  if (company) {
    const img = document.createElement("img");
    img.src = company.logo;
    img.alt = company.name + " logo";
    img.width = 28;
    img.height = 28;
    img.loading = "lazy";
    frame.append(img);
  }
  return frame;
};
