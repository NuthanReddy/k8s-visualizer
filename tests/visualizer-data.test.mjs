import assert from "node:assert/strict";
import test from "node:test";
import { components, flows, officialSources, scenarios } from "../src/data.js";
import { buildNarrationText } from "../src/narration.js";

test("flow ids and scenario ids are unique", () => {
  assert.equal(new Set(flows.map(({ id }) => id)).size, flows.length);
  assert.equal(new Set(scenarios.map(({ id }) => id)).size, scenarios.length);
});

test("every flow step references known nodes and an official source", () => {
  const componentIds = new Set(components.map(({ id }) => id));

  for (const flow of flows) {
    assert.ok(flow.steps.length >= 8, `${flow.id} needs enough guided events`);
    const nodeIds = new Set(flow.nodes.map(({ id }) => id));
    for (const node of flow.nodes) {
      assert.ok(componentIds.has(node.componentId), `${node.id} has a component`);
    }
    for (const step of flow.steps) {
      assert.ok(nodeIds.has(step.from), `${flow.id}: unknown source ${step.from}`);
      assert.ok(nodeIds.has(step.to), `${flow.id}: unknown target ${step.to}`);
      assert.match(step.source.url, /^https:\/\/kubernetes\.io\//);
    }
  }
});

test("scenario targets remain valid and point into their flow", () => {
  const byFlow = new Map(flows.map((flow) => [flow.id, flow]));
  for (const scenario of scenarios) {
    const flow = byFlow.get(scenario.flowId);
    assert.ok(flow, scenario.id);
    assert.ok(flow.steps[scenario.step], scenario.id);
  }
});

test("the source atlas includes the Kubernetes repository and official docs", () => {
  assert.equal(officialSources.sourceRepo.url, "https://github.com/kubernetes/kubernetes");
  assert.ok(
    Object.values(officialSources).every(({ url }) =>
      url.startsWith("https://kubernetes.io/") || url.startsWith("https://github.com/kubernetes/"),
    ),
  );
});

test("every flow step has step-specific narration copy", () => {
  for (const flow of flows) {
    flow.steps.forEach((step, index) => {
      const text = buildNarrationText(flow, index);
      assert.ok(text.includes(`Step ${index + 1} of ${flow.steps.length}`), flow.id);
      assert.ok(text.includes(step.title), `${flow.id}: ${step.title}`);
      assert.ok(text.includes(step.summary), `${flow.id}: ${step.title} summary`);
      assert.ok(text.length > 350, `${flow.id}: ${step.title} needs explanatory copy`);
    });
  }
});
