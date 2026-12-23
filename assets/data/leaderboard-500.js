"use strict";
window.EMBODIVERSE_500_RESULTS = {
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
    },
    "qwen": {
      "name": "Qwen4-Max",
      "harness": "Claude Code",
      "effort": "max"
    }
  },
  "successRates": {
    "astra": 29.2,
    "opus": 28.6,
    "deepseek": 6.8,
    "glm": 4.0,
    "qwen": 11.6
  },
  "toolCategories": [
    "Act",
    "Read preview",
    "Run code",
    "Read file",
    "Other"
  ],
  "resourceStats": [
    {
      "system": "astra",
      "simulationTime": 254.43,
      "apiCost": 51.62,
      "toolCalls": [
        28.7,
        19.1,
        8.5,
        42.0,
        1.8
      ]
    },
    {
      "system": "opus",
      "simulationTime": 238.89,
      "apiCost": 22.04,
      "toolCalls": [
        33.6,
        28.2,
        22.2,
        9.2,
        6.8
      ]
    },
    {
      "system": "qwen",
      "simulationTime": 467.49,
      "apiCost": 10.00,
      "toolCalls": [
        48.2,
        17.2,
        22.9,
        7.9,
        3.9
      ]
    },
    {
      "system": "deepseek",
      "simulationTime": 380.14,
      "apiCost": 6.69,
      "toolCalls": [
        36.9,
        39.9,
        11.6,
        5.7,
        5.9
      ]
    },
    {
      "system": "glm",
      "simulationTime": 444.18,
      "apiCost": 4.98,
      "toolCalls": [
        52.6,
        27.8,
        8.5,
        5.7,
        5.3
      ]
    }
  ]
};
