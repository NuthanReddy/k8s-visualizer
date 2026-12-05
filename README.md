# Kubernetes Visualizer

An interactive, static learning tool for tracing Kubernetes architecture and workload lifecycles from desired state to running containers and network traffic.

![Kubernetes Visualizer desktop with voice guide](docs/screenshots/kubernetes-voice-desktop.png)

## Explore

- **Cluster architecture** — API requests, etcd, controllers, scheduler, kubelet, CRI, Pod status, and Service routing.
- **Deployment rollout** — Pod template changes, ReplicaSets, rolling availability, readiness, and rollout completion.
- **Pod lifecycle & recovery** — Pending, Running, readiness, container restart backoff, Node failure, and controller-driven replacement.
- **Service request path** — DNS, Service objects, EndpointSlices, virtual IP routing, ready endpoints, and Pod networking.

Every flow includes topology and sequence views, a manifest view, step-by-step playback, a component inspector, jumpable scenarios, a searchable component atlas, and an event log. Steps link to the official Kubernetes documentation they explain.

Each step also has browser-native voice narration. Audio begins only after the user selects **Play narration**; pause, resume, stop, and a readable transcript are provided. Once started, narration follows newly selected steps while cancelling the prior utterance first. Browsers without Speech Synthesis show the complete transcript as a visible fallback.

## Local development

```bash
npm install
npm run dev
```

Run the integrity checks and production build with:

```bash
npm test
npm run build
npm run preview
```

## Accuracy model

The visualizer follows the ownership and reconciliation model documented by Kubernetes:

- kube-apiserver is the API front door and persistence boundary.
- etcd stores persisted cluster state; controllers reconcile through the API.
- kube-scheduler binds each unscheduled Pod once.
- kubelet reconciles assigned PodSpecs on a Node and drives a CRI-compatible runtime.
- higher-level controllers replace failed Pods; a Pod UID does not move between Nodes.
- Running and Ready are different signals.
- Service implementation varies: kube-proxy is optional when an equivalent network plugin dataplane provides Service routing.

The sequences are intentionally educational rather than exhaustive. A real cluster can include additional admission steps, watch caches, leases, topology constraints, CNI behavior, feature gates, and vendor-specific networking.

## Official sources

- [Kubernetes source](https://github.com/kubernetes/kubernetes)
- [Cluster architecture](https://kubernetes.io/docs/concepts/architecture/)
- [Controllers](https://kubernetes.io/docs/concepts/architecture/controller/)
- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
- [Services](https://kubernetes.io/docs/concepts/services-networking/service/)
- [EndpointSlices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/)
- [Virtual IPs and Service proxies](https://kubernetes.io/docs/reference/networking/virtual-ips/)

## GitHub Pages

The Vite base path is `/k8s-visualizer/`. The Pages workflow builds and deploys `dist` from `main` or the feature branch used for the initial publication.

## Screenshots

- [Desktop trace](docs/screenshots/kubernetes-desktop.png)
- [Mobile vertical trace](docs/screenshots/kubernetes-mobile.png)
- [Desktop voice guide](docs/screenshots/kubernetes-voice-desktop.png)
- [Mobile voice guide](docs/screenshots/kubernetes-voice-mobile.png)
- [Spark reference — topology](docs/screenshots/reference-spark-topology.png)
- [Spark reference — sequence](docs/screenshots/reference-spark-sequence.png)
