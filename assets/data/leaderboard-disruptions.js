"use strict";
window.EMBODIVERSE_DISRUPTIONS_RESULTS = {
  "baselines": {
    "astra": {
      "name": "GPT-6 Astra",
      "harness": "Codex CLI",
      "effort": "max"
    },
    "opus": {
      "name": "Claude Opus 5.5",
      "harness": "Claude Code",
      "effort": "max"
    },
    "deepseek": {
      "name": "DeepSeek V4.1 Flash",
      "harness": "Claude Code",
      "effort": "max"
    },
    "glm": {
      "name": "GLM-5.3 Flash",
      "harness": "Claude Code",
      "effort": "max"
    }
  },
  "successRateCeiling": 70,
  "levels": [
    {
      "label": "N",
      "name": "Nominal conditions",
      "opacity": 1
    },
    {
      "label": "S",
      "name": "Single-dimension disruptions",
      "opacity": 0.76
    },
    {
      "label": "C",
      "name": "Combined disruptions",
      "opacity": 0.56
    }
  ],
  "successRates": {
    "astra": 34.1,
    "opus": 34.1,
    "deepseek": 3.8,
    "glm": 0.0
  },
  "conditionRates": {
    "N": {
      "astra": 58.3,
      "opus": 50.0,
      "deepseek": 8.3,
      "glm": 0.0
    },
    "S": {
      "astra": 34.5,
      "opus": 35.7,
      "deepseek": 4.8,
      "glm": 0.0
    },
    "C": {
      "astra": 25.0,
      "opus": 25.0,
      "deepseek": 0.0,
      "glm": 0.0
    }
  }
};
