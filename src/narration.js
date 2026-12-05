import { getComponent } from "./data.js";

const speechText = (value) =>
  value
    .replaceAll("→", " to ")
    .replaceAll("·", ", ")
    .replaceAll("`", "")
    .replace(/\s+/g, " ")
    .trim();

export function buildNarrationText(flow, activeStep) {
  const step = flow.steps[activeStep];
  if (!step) {
    throw new RangeError(`Step ${activeStep} does not exist in flow ${flow.id}`);
  }

  const fromNode = flow.nodes.find(({ id }) => id === step.from);
  const toNode = flow.nodes.find(({ id }) => id === step.to);
  const from = fromNode?.label ?? getComponent(fromNode.componentId).label;
  const to = toNode?.label ?? getComponent(toNode.componentId).label;

  return [
    `Step ${activeStep + 1} of ${flow.steps.length} in ${flow.title}.`,
    `${step.title}.`,
    `${from} communicates with ${to}.`,
    speechText(step.summary),
    speechText(step.detail),
    `The control signal is ${speechText(step.event)}, using ${speechText(step.protocol)}.`,
    `Watch for ${speechText(step.watch)}.`,
    `The expected result is ${speechText(step.expected)}.`,
    `Checkpoint: ${speechText(step.checkpoint)}.`,
  ].join(" ");
}
