import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Boxes,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  CircleDot,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Fullscreen,
  GitBranch,
  Keyboard,
  Layers,
  ListTree,
  Menu,
  Minimize2,
  Moon,
  Network,
  PanelLeft,
  Pause,
  Play,
  Radar,
  RefreshCw,
  RotateCcw,
  Route,
  Search,
  Server,
  Shuffle,
  Square,
  StepForward,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  components,
  flows,
  getComponent,
  getFlow,
  officialSources,
  scenarios,
} from "./data.js";
import { useNarration } from "./useNarration.js";

const iconMap = {
  terminal: Terminal,
  server: Server,
  database: Database,
  repeat: RefreshCw,
  git: GitBranch,
  activity: Activity,
  box: Box,
  boxes: Boxes,
  layers: Layers,
  copy: Copy,
  network: Network,
  route: Route,
  shuffle: Shuffle,
  radar: Radar,
};

const views = [
  { id: "topology", label: "Topology", icon: Network },
  { id: "sequence", label: "Sequence", icon: GitBranch },
  { id: "manifest", label: "Manifest", icon: Code2 },
];

function readRoute() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const flow = getFlow(params.get("flow"));
  const requestedStep = Number(params.get("step") ?? "1") - 1;
  const requestedView = params.get("view");
  return {
    flowId: flow.id,
    step: Math.max(0, Math.min(requestedStep || 0, flow.steps.length - 1)),
    view: views.some(({ id }) => id === requestedView) ? requestedView : "topology",
  };
}

function KubeMark({ size = 28 }) {
  return (
    <svg
      className="kube-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Kubernetes Visualizer"
    >
      <g transform="translate(32 32)" fill="none" stroke="currentColor" strokeWidth="4.8">
        <circle r="12" />
        <path d="M0-25v8M0 17v8M-25 0h8M17 0h8M-18-18l6 6M12 12l6 6M18-18l-6 6M-12 12l-6 6" />
        <g fill="currentColor" stroke="none">
          <circle cx="0" cy="-25" r="3.5" />
          <circle cx="25" cy="0" r="3.5" />
          <circle cx="0" cy="25" r="3.5" />
          <circle cx="-25" cy="0" r="3.5" />
        </g>
      </g>
    </svg>
  );
}

function ComponentIcon({ componentId, size = 18, className = "" }) {
  const component = getComponent(componentId);
  const Icon = iconMap[component.icon] ?? CircleDot;
  return <Icon size={size} className={className} aria-hidden="true" />;
}

function AppHeader({
  onOpenSearch,
  theme,
  onToggleTheme,
  onToggleFullscreen,
  onOpenShortcuts,
  onOpenCatalog,
}) {
  return (
    <header className="app-header">
      <div className="brand-group">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          onClick={onOpenCatalog}
          aria-label="Open trace catalog"
        >
          <Menu size={18} />
        </button>
        <a className="brand" href="#flow=cluster-architecture&step=1&view=topology">
          <span className="brand-mark">
            <KubeMark size={31} />
          </span>
          <span className="brand-copy">
            <span className="brand-title">
              KUBERNETES <b>VISUALIZER</b>
            </span>
            <span className="brand-subtitle">ARCHITECTURE · CONTROL LOOPS · WORKLOADS</span>
          </span>
        </a>
      </div>

      <button className="global-search" type="button" onClick={onOpenSearch}>
        <Search size={15} />
        <span>Search flows, failures & components</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className="header-actions">
        <span className="official-pill">
          <span className="status-dot" />
          OFFICIAL DOCS
        </span>
        <button
          className="icon-button"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme (T)`}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button
          className="icon-button"
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen"
          title="Toggle fullscreen (F)"
        >
          <Fullscreen size={17} />
        </button>
        <button
          className="icon-button shortcuts-button"
          type="button"
          onClick={onOpenShortcuts}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
        >
          <Keyboard size={17} />
        </button>
      </div>
    </header>
  );
}

function FlowStepList({ flow, activeStep, onSelectStep }) {
  return (
    <div className="catalog-steps">
      {flow.steps.map((step, index) => (
        <button
          type="button"
          className={`catalog-step ${index === activeStep ? "active" : ""} ${
            index < activeStep ? "complete" : ""
          }`}
          key={`${flow.id}-${step.title}`}
          onClick={() => onSelectStep(index)}
        >
          <span className="catalog-step-number">{String(index + 1).padStart(2, "0")}</span>
          <span className="catalog-step-copy">
            <span>{step.title}</span>
            <small>{step.event}</small>
          </span>
          {index === activeStep && <span className="catalog-step-beacon" />}
        </button>
      ))}
    </div>
  );
}

function Catalog({
  flow,
  activeStep,
  isOpen,
  onClose,
  onSelectFlow,
  onSelectStep,
  onSelectScenario,
  onSelectComponent,
}) {
  const [tab, setTab] = useState("flows");

  return (
    <>
      <button
        className={`catalog-scrim ${isOpen ? "visible" : ""}`}
        type="button"
        onClick={onClose}
        aria-label="Close trace catalog"
      />
      <aside className={`catalog ${isOpen ? "open" : ""}`} aria-label="Trace catalog">
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">TRACE CATALOG</span>
            <strong>{String(flows.length).padStart(2, "0")} GUIDED FLOWS</strong>
          </div>
          <button className="icon-button close-catalog" type="button" onClick={onClose}>
            <X size={16} />
            <span className="sr-only">Close catalog</span>
          </button>
        </div>

        <div className="catalog-tabs" role="tablist" aria-label="Catalog sections">
          <button
            type="button"
            className={tab === "flows" ? "active" : ""}
            onClick={() => setTab("flows")}
            role="tab"
            aria-selected={tab === "flows"}
          >
            Flows <span>{flows.length}</span>
          </button>
          <button
            type="button"
            className={tab === "scenarios" ? "active" : ""}
            onClick={() => setTab("scenarios")}
            role="tab"
            aria-selected={tab === "scenarios"}
          >
            Scenarios <span>{scenarios.length}</span>
          </button>
          <button
            type="button"
            className={tab === "components" ? "active" : ""}
            onClick={() => setTab("components")}
            role="tab"
            aria-selected={tab === "components"}
          >
            Parts <span>{components.length}</span>
          </button>
        </div>

        <div className="catalog-scroll">
          {tab === "flows" && (
            <div className="flow-list">
              {flows.map((item, flowIndex) => {
                const active = item.id === flow.id;
                return (
                  <article className={`flow-card ${active ? "active" : ""}`} key={item.id}>
                    <button
                      className="flow-card-main"
                      type="button"
                      onClick={() => onSelectFlow(item.id)}
                    >
                      <span className="flow-card-number">{String(flowIndex + 1).padStart(2, "0")}</span>
                      <span className="flow-card-copy">
                        <span className="flow-card-title">{item.title}</span>
                        <span className="flow-card-summary">{item.description}</span>
                        <span className="flow-card-meta">
                          <span style={{ "--flow-accent": item.accent }}>{item.mode}</span>
                          <span>{item.steps.length} events</span>
                          <span>{item.duration}</span>
                        </span>
                      </span>
                    </button>
                    {active && (
                      <FlowStepList
                        flow={item}
                        activeStep={activeStep}
                        onSelectStep={onSelectStep}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {tab === "scenarios" && (
            <div className="scenario-list">
              <div className="catalog-note">
                <Activity size={14} />
                Choose a symptom to jump to the relevant event.
              </div>
              {scenarios.map((scenario) => (
                <button
                  className="scenario-card"
                  type="button"
                  key={scenario.id}
                  onClick={() => onSelectScenario(scenario)}
                >
                  <span className="scenario-badge">{scenario.badge}</span>
                  <strong>{scenario.title}</strong>
                  <small>{scenario.summary}</small>
                  <span className="scenario-link">
                    Open event <ArrowRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === "components" && (
            <div className="component-list">
              <div className="catalog-note">
                <Layers size={14} />
                API objects, control loops, and node services.
              </div>
              {components.map((component) => (
                <button
                  className="component-list-item"
                  type="button"
                  key={component.id}
                  onClick={() => onSelectComponent(component.id)}
                >
                  <span className="component-list-icon" style={{ color: component.color }}>
                    <ComponentIcon componentId={component.id} size={16} />
                  </span>
                  <span>
                    <strong>{component.label}</strong>
                    <small>{component.plane}</small>
                  </span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="catalog-footer">
          <span className="status-dot" />
          <span>
            Guided by <a href="https://kubernetes.io/docs/">Kubernetes docs</a>
          </span>
        </div>
      </aside>
    </>
  );
}

function ViewTabs({ view, onChange }) {
  return (
    <div className="view-tabs" role="tablist" aria-label="Visualization view">
      {views.map(({ id, label, icon: Icon }) => (
        <button
          type="button"
          role="tab"
          aria-selected={view === id}
          className={view === id ? "active" : ""}
          key={id}
          onClick={() => onChange(id)}
        >
          <Icon size={14} />
          {label}
        </button>
      ))}
    </div>
  );
}

function TopologyView({ flow, activeStep, onSelectNode, onSelectStep, selectedComponent }) {
  const width = 1080;
  const height = 540;
  const nodeMap = new Map(flow.nodes.map((node) => [node.id, node]));
  const active = flow.steps[activeStep];

  const makePath = (step, edgeIndex) => {
    const from = nodeMap.get(step.from);
    const to = nodeMap.get(step.to);
    const nodeWidth = 174;
    const nodeHeight = 76;
    const fromCenter = { x: from.x + nodeWidth / 2, y: from.y + nodeHeight / 2 };
    const toCenter = { x: to.x + nodeWidth / 2, y: to.y + nodeHeight / 2 };
    const dx = toCenter.x - fromCenter.x;
    const dy = toCenter.y - fromCenter.y;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const start = horizontal
      ? { x: fromCenter.x + Math.sign(dx) * nodeWidth / 2, y: fromCenter.y }
      : { x: fromCenter.x, y: fromCenter.y + Math.sign(dy) * nodeHeight / 2 };
    const end = horizontal
      ? { x: toCenter.x - Math.sign(dx) * nodeWidth / 2, y: toCenter.y }
      : { x: toCenter.x, y: toCenter.y - Math.sign(dy) * nodeHeight / 2 };
    const offset = ((edgeIndex % 3) - 1) * 7;
    if (horizontal) {
      const midpoint = (start.x + end.x) / 2;
      return `M${start.x},${start.y + offset} C${midpoint},${start.y + offset} ${midpoint},${
        end.y + offset
      } ${end.x},${end.y + offset}`;
    }
    const midpoint = (start.y + end.y) / 2;
    return `M${start.x + offset},${start.y} C${start.x + offset},${midpoint} ${
      end.x + offset
    },${midpoint} ${end.x + offset},${end.y}`;
  };

  return (
    <>
      <div className="topology-stage" aria-label={`${flow.title} topology`}>
        <svg
          className="topology-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Interactive topology for ${flow.title}`}
        >
        <defs>
          <pattern id="diagram-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" strokeWidth="0.55" />
          </pattern>
          <marker
            id="arrow-default"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--edge)" />
          </marker>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={flow.accent} />
          </marker>
          <filter id="edge-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={width} height={height} fill="url(#diagram-grid)" opacity="0.22" />
        <g className="diagram-lanes">
          <rect x="20" y="32" width="234" height="478" rx="18" />
          <rect x="272" y="32" width="500" height="478" rx="18" />
          <rect x="790" y="32" width="250" height="478" rx="18" />
          <text x="42" y="54">CLIENT / DECLARATION</text>
          <text x="296" y="54">CONTROL PLANE / OBJECT MODEL</text>
          <text x="814" y="54">NODE / WORKLOAD DATA PLANE</text>
        </g>

        <g className="diagram-edges" aria-hidden="true">
          {flow.steps.map((step, index) => (
            <path
              key={`edge-${index}-${step.title}`}
              className={`diagram-edge ${index === activeStep ? "active" : ""} ${
                index < activeStep ? "complete" : ""
              }`}
              d={makePath(step, index)}
              markerEnd={index === activeStep ? "url(#arrow-active)" : "url(#arrow-default)"}
              pathLength="100"
              style={{ "--active-edge": flow.accent }}
              filter={index === activeStep ? "url(#edge-glow)" : undefined}
            />
          ))}
        </g>

        {flow.nodes.map((node) => {
          const component = getComponent(node.componentId);
          const Icon = iconMap[component.icon] ?? CircleDot;
          const isCurrent =
            active && (active.from === node.id || active.to === node.id);
          const selected = selectedComponent === node.componentId;
          return (
            <foreignObject x={node.x} y={node.y} width="174" height="76" key={node.id}>
              <button
                type="button"
                className={`diagram-node ${isCurrent ? "current" : ""} ${
                  selected ? "selected" : ""
                }`}
                style={{ "--node-color": component.color, "--flow-accent": flow.accent }}
                onClick={() => onSelectNode(node.componentId)}
                aria-label={`Inspect ${node.label ?? component.label}`}
              >
                <span className="diagram-node-icon">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <span className="diagram-node-copy">
                  <strong>{node.label ?? component.label}</strong>
                  <small>{node.subLabel ?? component.short}</small>
                </span>
                {node.badge && <span className="node-badge">{node.badge}</span>}
                <span className="node-pulse" />
              </button>
            </foreignObject>
          );
        })}

        <g className="active-event-label" aria-live="polite">
          <rect x="266" y="486" width="520" height="34" rx="10" />
          <circle cx="289" cy="503" r="4" fill={flow.accent} />
          <text x="304" y="507">
            {String(activeStep + 1).padStart(2, "0")} · {active.event}
          </text>
          <text className="active-event-protocol" x="764" y="507" textAnchor="end">
            {active.protocol}
          </text>
        </g>
        </svg>
        <div className="canvas-hint">
          <MouseHint />
          Select a component to inspect
        </div>
      </div>
      <div className="mobile-topology" aria-label={`${flow.title} vertical trace`}>
        <div className="mobile-trace-heading">
          <span>VERTICAL TRACE</span>
          <span>Tap an event to focus it</span>
        </div>
        {flow.steps.map((step, index) => {
          const from = nodeMap.get(step.from);
          const to = nodeMap.get(step.to);
          const fromComponent = getComponent(from.componentId);
          const toComponent = getComponent(to.componentId);
          return (
            <button
              className={`mobile-trace-event ${index === activeStep ? "active" : ""} ${
                index < activeStep ? "complete" : ""
              }`}
              type="button"
              key={`${flow.id}-mobile-${index}`}
              onClick={() => onSelectStep(index)}
            >
              <span className="mobile-trace-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="mobile-trace-path">
                <span>
                  <ComponentIcon componentId={fromComponent.id} size={14} />
                  {from.label ?? fromComponent.label}
                </span>
                <ArrowRight size={13} />
                <span>
                  <ComponentIcon componentId={toComponent.id} size={14} />
                  {to.label ?? toComponent.label}
                </span>
              </span>
              <strong>{step.title}</strong>
              <small>{step.event}</small>
              {index === activeStep && <span className="mobile-trace-focus">CURRENT</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function MouseHint() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 2.2 12.7 9l-4.2.8 2 3.6-1.8 1-2-3.5L3 14V2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SequenceView({ flow, activeStep, onSelectStep }) {
  const participants = flow.nodes.slice(0, 10);
  const width = 1120;
  const top = 84;
  const rowHeight = 47;
  const height = top + flow.steps.length * rowHeight + 58;
  const spacing = width / participants.length;
  const xFor = (nodeId) => {
    const index = participants.findIndex(({ id }) => id === nodeId);
    return spacing * (Math.max(0, index) + 0.5);
  };
  const markerId = `sequence-arrow-${flow.id}`;

  return (
    <div className="sequence-scroll">
      <svg className="sequence-svg" viewBox={`0 0 ${width} ${height}`} role="img">
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
          <filter id="sequence-glow" x="-20%" y="-100%" width="140%" height="300%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {participants.map((node) => {
          const component = getComponent(node.componentId);
          const Icon = iconMap[component.icon] ?? CircleDot;
          const x = xFor(node.id);
          return (
            <g key={node.id}>
              <line
                className="sequence-lifeline"
                x1={x}
                y1="64"
                x2={x}
                y2={height - 28}
              />
              <rect className="sequence-participant" x={x - 49} y="18" width="98" height="46" rx="8" />
              <foreignObject x={x - 41} y="23" width="82" height="36">
                <div className="sequence-participant-copy">
                  <Icon size={12} style={{ color: component.color }} />
                  <strong>{node.label ?? component.label}</strong>
                </div>
              </foreignObject>
            </g>
          );
        })}

        {flow.steps.map((step, index) => {
          const y = top + index * rowHeight + rowHeight / 2;
          const fromX = xFor(step.from);
          const toX = xFor(step.to);
          const current = index === activeStep;
          const complete = index < activeStep;
          const delta = toX - fromX;
          return (
            <g
              key={`${flow.id}-sequence-${index}`}
              className={`sequence-row ${current ? "active" : ""} ${complete ? "complete" : ""}`}
              onClick={() => onSelectStep(index)}
              role="button"
              tabIndex="0"
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onSelectStep(index);
              }}
              aria-label={`Step ${index + 1}: ${step.title}`}
            >
              <rect
                className="sequence-row-hit"
                x="12"
                y={y - rowHeight / 2}
                width={width - 24}
                height={rowHeight}
                rx="8"
              />
              <text className="sequence-index" x="28" y={y + 4}>
                {String(index + 1).padStart(2, "0")}
              </text>
              <line
                className="sequence-message"
                x1={fromX + Math.sign(delta || 1) * 8}
                y1={y}
                x2={toX - Math.sign(delta || 1) * 9}
                y2={y}
                markerEnd={`url(#${markerId})`}
                style={{
                  stroke: current ? flow.accent : complete ? "var(--text-secondary)" : "var(--edge)",
                }}
              />
              <rect
                className="sequence-label-bg"
                x={(fromX + toX) / 2 - Math.min(100, Math.abs(delta) / 3)}
                y={y - 18}
                width={Math.min(200, Math.abs(delta) / 1.5)}
                height="18"
                rx="5"
              />
              <text className="sequence-label" x={(fromX + toX) / 2} y={y - 6} textAnchor="middle">
                {step.event}
              </text>
              <text className="sequence-time" x={width - 25} y={y + 4} textAnchor="end">
                {step.protocol}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ManifestView({ flow, activeStep }) {
  const lines = flow.manifest.split("\n");
  const step = flow.steps[activeStep];
  const activeLine = 2 + (activeStep % Math.max(1, lines.length - 4));

  return (
    <div className="manifest-view">
      <div className="manifest-window">
        <div className="manifest-titlebar">
          <span className="window-dots">
            <i />
            <i />
            <i />
          </span>
          <span>{flow.manifestLabel}</span>
          <span>YAML</span>
        </div>
        <pre className="manifest-code" aria-label={`${flow.title} manifest`}>
          <code>
            {lines.map((line, index) => (
              <span className={`code-line ${index === activeLine ? "active" : ""}`} key={index}>
                <span className="line-number">{String(index + 1).padStart(2, "0")}</span>
                <span className={line.trim().startsWith("-") ? "code-list-value" : ""}>
                  {line || " "}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
      <div className="manifest-context">
        <span className="eyebrow">READING THE DECLARATION</span>
        <h3>The API stores intent. Controllers create outcome.</h3>
        <p>{flow.takeaway}</p>
        <div className="manifest-event">
          <span className="manifest-event-index">{String(activeStep + 1).padStart(2, "0")}</span>
          <div>
            <small>CURRENT EVENT</small>
            <strong>{step.title}</strong>
            <span>{step.expected}</span>
          </div>
        </div>
        <ul className="manifest-observations">
          <li>
            <Check size={14} />
            The manifest changes desired state.
          </li>
          <li>
            <Check size={14} />
            Controllers compare desired and observed state.
          </li>
          <li>
            <Check size={14} />
            Every persisted change still crosses kube-apiserver.
          </li>
        </ul>
      </div>
    </div>
  );
}

function Transport({
  flow,
  activeStep,
  isPlaying,
  onStep,
  onPlayToggle,
  onReset,
  speed,
  onSpeedChange,
}) {
  const progress = ((activeStep + 1) / flow.steps.length) * 100;
  return (
    <div className="transport">
      <div className="transport-main">
        <button className="transport-button" type="button" onClick={onReset} title="Reset (R)">
          <RotateCcw size={14} />
          <span>RESET</span>
        </button>
        <button
          className="transport-icon"
          type="button"
          onClick={() => onStep(activeStep - 1)}
          disabled={activeStep === 0}
          title="Previous event (Left Arrow)"
          aria-label="Previous event"
        >
          <ChevronLeft size={17} />
        </button>
        <button
          className={`transport-play ${isPlaying ? "playing" : ""}`}
          type="button"
          onClick={onPlayToggle}
          title="Play or pause trace (Space)"
        >
          {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          {isPlaying ? "PAUSE" : "PLAY"}
        </button>
        <button
          className="transport-button"
          type="button"
          onClick={() => onStep(activeStep + 1)}
          disabled={activeStep === flow.steps.length - 1}
          title="Next event (Right Arrow)"
        >
          <span>STEP</span>
          <StepForward size={15} />
        </button>
        <label className="speed-select">
          <span className="sr-only">Playback speed</span>
          <select value={speed} onChange={(event) => onSpeedChange(Number(event.target.value))}>
            <option value="0.75">0.75×</option>
            <option value="1">1×</option>
            <option value="1.5">1.5×</option>
          </select>
        </label>
      </div>
      <div className="timeline-wrap">
        <div className="timeline-labels">
          <span>CONTROL LOOP PROGRESS</span>
          <strong>
            {String(activeStep + 1).padStart(2, "0")} /{" "}
            {String(flow.steps.length).padStart(2, "0")}
          </strong>
        </div>
        <div className="timeline-track">
          <span className="timeline-fill" style={{ "--progress": progress / 100 }} />
          {flow.steps.map((step, index) => (
            <button
              key={index}
              type="button"
              className={`timeline-point ${index === activeStep ? "active" : ""} ${
                index < activeStep ? "complete" : ""
              }`}
              style={{ left: `${((index + 1) / flow.steps.length) * 100}%` }}
              onClick={() => onStep(index)}
              aria-label={`Jump to step ${index + 1}: ${step.title}`}
              title={`${index + 1}. ${step.title}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CopyButton({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  const copyValue = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 1400);
  };

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  return (
    <button className={`copy-button ${copied ? "copied" : ""}`} type="button" onClick={copyValue}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "COPIED" : label}
    </button>
  );
}

function NarrationControls({ flow, activeStep, narration }) {
  const labels = {
    idle: "Ready — narration starts only when selected",
    loading: "Loading step audio — Kokoro-82M v1.0",
    speaking: `Speaking step ${String(activeStep + 1).padStart(2, "0")} of ${String(
      flow.steps.length,
    ).padStart(2, "0")}`,
    paused: `Paused on step ${String(activeStep + 1).padStart(2, "0")}`,
    complete: "Step complete — voice guide will follow the next selected event",
    error: narration.error,
    unsupported: "Voice narration is unavailable in this browser",
  };
  const audioPlaying = narration.status === "speaking" || narration.status === "loading";
  const primaryLabel =
    audioPlaying
      ? "Pause narration"
      : narration.status === "paused"
        ? "Resume narration"
        : narration.status === "complete"
          ? "Replay step"
          : "Play narration";

  return (
    <section
      className={`narration-panel ${narration.sessionActive ? "session-active" : ""}`}
      aria-label="Voice-over controls"
      data-narration-status={narration.status}
    >
      <div className="narration-heading">
        <span className="narration-icon">
          {narration.supported ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </span>
        <div>
          <span className="eyebrow">VOICE GUIDE</span>
          <strong>Listen to step {String(activeStep + 1).padStart(2, "0")}</strong>
          <small>Kokoro-82M v1.0 · English · {flow.steps[activeStep].title}</small>
        </div>
      </div>

      <div className="narration-actions">
        <button
          className={`narration-primary ${audioPlaying ? "playing" : ""}`}
          type="button"
          onClick={narration.toggle}
          disabled={!narration.supported}
          aria-label={primaryLabel}
        >
          {audioPlaying ? (
            <Pause size={14} fill="currentColor" />
          ) : (
            <Play size={14} fill="currentColor" />
          )}
          <span>{primaryLabel}</span>
        </button>
        <button
          className="narration-stop"
          type="button"
          onClick={narration.stop}
          disabled={!narration.sessionActive}
          aria-label="Stop narration"
        >
          <Square size={12} fill="currentColor" />
          Stop
        </button>
      </div>

      <div className={`narration-status ${narration.status}`} aria-live="polite">
        <span className="narration-status-dot" />
        {labels[narration.status]}
      </div>

      {narration.supported ? (
        <details className="narration-transcript">
          <summary>Read narration transcript</summary>
          <p>{narration.text}</p>
        </details>
      ) : (
        <div className="narration-fallback" role="status">
          <strong>Readable fallback</strong>
          <p>{narration.text}</p>
        </div>
      )}
    </section>
  );
}

function Inspector({
  flow,
  activeStep,
  selectedComponent,
  inspectorTab,
  onTabChange,
  onStep,
}) {
  const step = flow.steps[activeStep];
  const component = selectedComponent ? getComponent(selectedComponent) : null;

  return (
    <aside className="inspector" aria-label="Flow inspector">
      <div className="inspector-header">
        <div>
          <span className="eyebrow">INSPECTOR</span>
          <strong>Why this event happens</strong>
        </div>
        <div className="inspector-live">
          <span />
          LIVE TRACE
        </div>
      </div>

      <div className="inspector-tabs">
        <button
          type="button"
          className={inspectorTab === "step" ? "active" : ""}
          onClick={() => onTabChange("step")}
        >
          Step detail
        </button>
        <button
          type="button"
          className={inspectorTab === "component" ? "active" : ""}
          onClick={() => onTabChange("component")}
          disabled={!component}
        >
          Component
        </button>
        <button
          type="button"
          className={inspectorTab === "sources" ? "active" : ""}
          onClick={() => onTabChange("sources")}
        >
          Sources
        </button>
      </div>

      <div className="inspector-body">
        {inspectorTab === "step" && (
          <>
            <div className="step-index-row">
              <span className="step-index">
                STEP {String(activeStep + 1).padStart(2, "0")} /{" "}
                {String(flow.steps.length).padStart(2, "0")}
              </span>
              <span
                className={`step-tone ${step.tone === "danger" ? "danger" : step.tone === "warning" ? "warning" : ""}`}
              >
                {step.tone === "danger"
                  ? "FAILURE"
                  : step.tone === "warning"
                    ? "RECOVERY"
                    : "RECONCILE"}
              </span>
            </div>
            <h2>{step.title}</h2>
            <p className="inspector-summary">{step.summary}</p>
            <div className="signal-card" style={{ "--signal-accent": flow.accent }}>
              <span className="signal-icon">
                <ChevronsRight size={17} />
              </span>
              <div>
                <span className="eyebrow">CONTROL SIGNAL</span>
                <strong>{step.event}</strong>
                <small>{step.protocol}</small>
              </div>
            </div>
            <div className="inspector-section">
              <span className="eyebrow">WHAT ACTUALLY HAPPENS</span>
              <p>{step.detail}</p>
            </div>
            <div className="command-card">
              <div className="command-card-header">
                <span>
                  <Terminal size={12} />
                  EVENT / COMMAND
                </span>
                <CopyButton value={step.command} />
              </div>
              <code>{step.command}</code>
            </div>
            <div className="state-grid">
              <div>
                <span>OBSERVE</span>
                <strong>{step.watch}</strong>
              </div>
              <div>
                <span>EXPECT</span>
                <strong>{step.expected}</strong>
              </div>
            </div>
            <div className="checkpoint">
              <CircleDot size={14} />
              <div>
                <span>CHECKPOINT</span>
                <strong>{step.checkpoint}</strong>
              </div>
            </div>
            <a
              className="official-source-link"
              href={step.source.url}
              target="_blank"
              rel="noreferrer"
            >
              <BookOpen size={14} />
              {step.source.label}
              <ExternalLink size={12} />
            </a>
            <div className="inspector-nav">
              <button
                type="button"
                onClick={() => onStep(activeStep - 1)}
                disabled={activeStep === 0}
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <span>
                {activeStep + 1} / {flow.steps.length}
              </span>
              <button
                className="primary"
                type="button"
                onClick={() => onStep(activeStep + 1)}
                disabled={activeStep === flow.steps.length - 1}
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </>
        )}

        {inspectorTab === "component" && component && (
          <div className="component-inspector">
            <div className="component-hero" style={{ "--component-color": component.color }}>
              <ComponentIcon componentId={component.id} size={26} />
              <span>{component.plane}</span>
            </div>
            <h2>{component.label}</h2>
            <p className="inspector-summary">{component.summary}</p>
            <div className="inspector-section">
              <span className="eyebrow">ROLE IN THE CLUSTER</span>
              <p>{component.detail}</p>
            </div>
            <div className="component-facts">
              <div>
                <span>ABSTRACTION</span>
                <strong>{component.plane}</strong>
              </div>
              <div>
                <span>INTERACTIONS</span>
                <strong>
                  {
                    flow.steps.filter(
                      (step) =>
                        flow.nodes.find((node) => node.id === step.from)?.componentId ===
                          component.id ||
                        flow.nodes.find((node) => node.id === step.to)?.componentId ===
                          component.id,
                    ).length
                  }{" "}
                  traced
                </strong>
              </div>
            </div>
            <a
              className="official-source-link"
              href={component.source.url}
              target="_blank"
              rel="noreferrer"
            >
              <BookOpen size={14} />
              {component.source.label}
              <ExternalLink size={12} />
            </a>
          </div>
        )}

        {inspectorTab === "sources" && (
          <div className="sources-panel">
            <h2>Grounded in official docs</h2>
            <p className="inspector-summary">
              The trace is an educational model. Exact component placement and networking can vary
              by Kubernetes distribution.
            </p>
            {Object.values(officialSources).map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                <BookOpen size={14} />
                <span>{source.label}</span>
                <ExternalLink size={12} />
              </a>
            ))}
            <div className="source-caveat">
              <span>MODEL NOTE</span>
              Sequence is simplified to reveal ownership and reconciliation. It does not show every
              admission, cache, lease, or network implementation detail.
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function EventLog({ flow, activeStep, onSelectStep, isOpen, onToggle }) {
  return (
    <section className={`event-log ${isOpen ? "open" : "closed"}`}>
      <button className="event-log-heading" type="button" onClick={onToggle}>
        <span>
          <span className="eyebrow">WIRE TRACE LOG</span>
          <strong>{String(flow.steps.length).padStart(2, "0")} EVENTS</strong>
        </span>
        <span className="event-log-state">
          {isOpen ? "COLLAPSE" : "EXPAND"} {isOpen ? <Minimize2 size={13} /> : <ListTree size={13} />}
        </span>
      </button>
      {isOpen && (
        <div className="event-table-wrap">
          <table className="event-table">
            <thead>
              <tr>
                <th>STEP</th>
                <th>EVENT</th>
                <th>HOP</th>
                <th>PROTOCOL</th>
                <th>CHECKPOINT</th>
              </tr>
            </thead>
            <tbody>
              {flow.steps.map((step, index) => {
                const from = flow.nodes.find(({ id }) => id === step.from);
                const to = flow.nodes.find(({ id }) => id === step.to);
                return (
                  <tr
                    key={index}
                    className={`${index === activeStep ? "active" : ""} ${
                      index < activeStep ? "complete" : ""
                    }`}
                    onClick={() => onSelectStep(index)}
                  >
                    <td>
                      <span className="event-step">{String(index + 1).padStart(2, "0")}</span>
                    </td>
                    <td>
                      <button type="button" onClick={() => onSelectStep(index)}>
                        {step.event}
                      </button>
                      <small>{step.title}</small>
                    </td>
                    <td>
                      <span>{from?.label ?? getComponent(from.componentId).label}</span>
                      <ArrowRight size={12} />
                      <span>{to?.label ?? getComponent(to.componentId).label}</span>
                    </td>
                    <td>
                      <span className="protocol-pill">{step.protocol}</span>
                    </td>
                    <td>{step.checkpoint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function SearchDialog({ isOpen, onClose, onSelectFlow, onSelectScenario, onSelectComponent }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen]);

  const normalized = query.trim().toLowerCase();
  const matches = useMemo(() => {
    const items = [
      ...flows.map((flow) => ({
        type: "FLOW",
        title: flow.title,
        summary: flow.description,
        data: flow,
        search: `${flow.title} ${flow.mode} ${flow.description}`,
      })),
      ...scenarios.map((scenario) => ({
        type: "SCENARIO",
        title: scenario.title,
        summary: scenario.summary,
        data: scenario,
        search: `${scenario.title} ${scenario.summary} ${scenario.badge}`,
      })),
      ...components.map((component) => ({
        type: "COMPONENT",
        title: component.label,
        summary: component.summary,
        data: component,
        search: `${component.label} ${component.summary} ${component.plane}`,
      })),
    ];
    const filtered = normalized
      ? items.filter((item) => item.search.toLowerCase().includes(normalized))
      : items.slice(0, 7);
    return filtered.slice(0, 12);
  }, [normalized]);

  if (!isOpen) return null;

  const select = (item) => {
    if (item.type === "FLOW") onSelectFlow(item.data.id);
    if (item.type === "SCENARIO") onSelectScenario(item.data);
    if (item.type === "COMPONENT") onSelectComponent(item.data.id);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search visualizer"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try: scheduler, CrashLoopBackOff, endpoint, rollout…"
            aria-label="Search flows, scenarios, and components"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="search-results">
          <span className="search-caption">
            {normalized ? `${matches.length} MATCHES` : "QUICK JUMPS"}
          </span>
          {matches.map((item) => (
            <button type="button" key={`${item.type}-${item.data.id}`} onClick={() => select(item)}>
              <span className={`result-type ${item.type.toLowerCase()}`}>{item.type}</span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.summary}</small>
              </span>
              <ArrowRight size={14} />
            </button>
          ))}
          {!matches.length && (
            <div className="search-empty">
              <Search size={22} />
              <strong>No matching Kubernetes trace</strong>
              <span>Try a component, failure mode, or lifecycle concept.</span>
            </div>
          )}
        </div>
        <div className="search-footer">
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
          <span>All explanations link to kubernetes.io</span>
        </div>
      </section>
    </div>
  );
}

function ShortcutsDialog({ onClose }) {
  const items = [
    ["Space", "Play / pause trace"],
    ["← / →", "Previous / next event"],
    ["R", "Reset trace"],
    ["Ctrl K", "Search the visualizer"],
    ["T", "Toggle light / dark theme"],
    ["F", "Toggle fullscreen"],
    ["?", "Show shortcuts"],
  ];
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="shortcuts-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="shortcuts-header">
          <span className="shortcuts-icon">
            <Keyboard size={20} />
          </span>
          <div>
            <span className="eyebrow">NAVIGATION</span>
            <h2>Keyboard shortcuts</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="shortcut-list">
          {items.map(([key, description]) => (
            <div key={key}>
              <span>{description}</span>
              <kbd>{key}</kbd>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const initialRoute = useMemo(readRoute, []);
  const [flowId, setFlowId] = useState(initialRoute.flowId);
  const [activeStep, setActiveStep] = useState(initialRoute.step);
  const [view, setView] = useState(initialRoute.view);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [theme, setTheme] = useState("dark");
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [eventLogOpen, setEventLogOpen] = useState(true);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [inspectorTab, setInspectorTab] = useState("step");

  const flow = getFlow(flowId);
  const narration = useNarration(flow, activeStep);

  const setStep = (next) => {
    setIsPlaying(false);
    setActiveStep(Math.max(0, Math.min(next, flow.steps.length - 1)));
    setInspectorTab("step");
  };

  const selectFlow = (nextId, nextStep = 0) => {
    const nextFlow = getFlow(nextId);
    setFlowId(nextFlow.id);
    setActiveStep(Math.max(0, Math.min(nextStep, nextFlow.steps.length - 1)));
    setIsPlaying(false);
    setSelectedComponent(null);
    setInspectorTab("step");
    setCatalogOpen(false);
  };

  const selectScenario = (scenario) => selectFlow(scenario.flowId, scenario.step);

  const selectComponent = (componentId) => {
    setSelectedComponent(componentId);
    setInspectorTab("component");
    setCatalogOpen(false);
  };

  const togglePlay = () => {
    if (activeStep === flow.steps.length - 1) setActiveStep(0);
    setIsPlaying((playing) => !playing);
    setInspectorTab("step");
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("flow", flowId);
    params.set("step", String(activeStep + 1));
    params.set("view", view);
    history.replaceState(null, "", `#${params.toString()}`);
  }, [flowId, activeStep, view]);

  useEffect(() => {
    const onHashChange = () => {
      const route = readRoute();
      setFlowId(route.flowId);
      setActiveStep(route.step);
      setView(route.view);
      setIsPlaying(false);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || narration.blocksAutoAdvance) return undefined;
    const timer = window.setInterval(() => {
      setActiveStep((current) => {
        if (current >= flow.steps.length - 1) {
          setIsPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 1900 / speed);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, flow.steps.length, narration.blocksAutoAdvance]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        if (event.key === "Escape") {
          setSearchOpen(false);
          setShortcutsOpen(false);
        }
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setStep(activeStep + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setStep(activeStep - 1);
      } else if (event.key === " ") {
        event.preventDefault();
        togglePlay();
      } else if (event.key.toLowerCase() === "r") {
        setStep(0);
      } else if (event.key.toLowerCase() === "t") {
        setTheme((current) => (current === "dark" ? "light" : "dark"));
      } else if (event.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (event.key === "?") {
        setShortcutsOpen(true);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setShortcutsOpen(false);
        setCatalogOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStep, flow.steps.length]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen?.();
    }
  };

  return (
    <div className="app-shell">
      <AppHeader
        onOpenSearch={() => setSearchOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
        onToggleFullscreen={toggleFullscreen}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenCatalog={() => setCatalogOpen(true)}
      />

      <div className="app-layout">
        <Catalog
          flow={flow}
          activeStep={activeStep}
          isOpen={catalogOpen}
          onClose={() => setCatalogOpen(false)}
          onSelectFlow={selectFlow}
          onSelectStep={setStep}
          onSelectScenario={selectScenario}
          onSelectComponent={selectComponent}
        />

        <main className="main-content">
          <section className="flow-heading">
            <div>
              <div className="flow-breadcrumb">
                <span>KUBERNETES TRACE</span>
                <ChevronRight size={12} />
                <span style={{ color: flow.accent }}>{flow.eyebrow}</span>
              </div>
              <h1>{flow.title}</h1>
              <p>{flow.description}</p>
            </div>
            <div className="flow-heading-meta">
              <span className="mode-badge" style={{ "--flow-accent": flow.accent }}>
                <span />
                {flow.mode}
              </span>
              <span>
                {flow.steps.length} <small>events</small>
              </span>
              <span>
                {flow.duration} <small>guided read</small>
              </span>
            </div>
          </section>

          <section className="visualizer-workspace">
            <div className="workspace-main">
              <div className="canvas-toolbar">
                <ViewTabs view={view} onChange={setView} />
                <div className="canvas-status">
                  <span className="canvas-status-dot" />
                  {isPlaying ? "TRACE RUNNING" : "TRACE READY"}
                </div>
              </div>

              <div className="canvas-viewport">
                {view === "topology" && (
                  <TopologyView
                    flow={flow}
                    activeStep={activeStep}
                    onSelectNode={selectComponent}
                    onSelectStep={setStep}
                    selectedComponent={selectedComponent}
                  />
                )}
                {view === "sequence" && (
                  <SequenceView flow={flow} activeStep={activeStep} onSelectStep={setStep} />
                )}
                {view === "manifest" && <ManifestView flow={flow} activeStep={activeStep} />}
              </div>

              <Transport
                flow={flow}
                activeStep={activeStep}
                isPlaying={isPlaying}
                onStep={setStep}
                onPlayToggle={togglePlay}
                onReset={() => setStep(0)}
                speed={speed}
                onSpeedChange={setSpeed}
              />
              <NarrationControls flow={flow} activeStep={activeStep} narration={narration} />
            </div>

            <Inspector
              flow={flow}
              activeStep={activeStep}
              selectedComponent={selectedComponent}
              inspectorTab={inspectorTab}
              onTabChange={setInspectorTab}
              onStep={setStep}
            />
          </section>

          <div className="takeaway-strip">
            <span className="takeaway-icon" style={{ color: flow.accent }}>
              <ChevronsRight size={18} />
            </span>
            <div>
              <span className="eyebrow">KEY MENTAL MODEL</span>
              <p>{flow.takeaway}</p>
            </div>
          </div>

          <EventLog
            flow={flow}
            activeStep={activeStep}
            onSelectStep={setStep}
            isOpen={eventLogOpen}
            onToggle={() => setEventLogOpen((open) => !open)}
          />

          <footer className="page-footer">
            <span>
              <KubeMark size={15} />
              KUBERNETES VISUALIZER
            </span>
            <span>Educational topology · official concepts · implementation-aware caveats</span>
            <a href={officialSources.sourceRepo.url} target="_blank" rel="noreferrer">
              Kubernetes source <ExternalLink size={11} />
            </a>
          </footer>
        </main>
      </div>

      <SearchDialog
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectFlow={selectFlow}
        onSelectScenario={selectScenario}
        onSelectComponent={selectComponent}
      />
      {shortcutsOpen && <ShortcutsDialog onClose={() => setShortcutsOpen(false)} />}
    </div>
  );
}
