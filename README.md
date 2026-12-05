# Kubernetes Visualizer

An interactive, static learning tool for tracing Kubernetes architecture and workload lifecycles from desired state to running containers and network traffic.

![Kubernetes Visualizer desktop with voice guide](docs/screenshots/kubernetes-voice-desktop.png)

## Explore

- **Cluster architecture** — API requests, etcd, controllers, scheduler, kubelet, CRI, Pod status, and Service routing.
- **Deployment rollout** — Pod template changes, ReplicaSets, rolling availability, readiness, and rollout completion.
- **Pod lifecycle & recovery** — Pending, Running, readiness, container restart backoff, Node failure, and controller-driven replacement.
- **Service request path** — DNS, Service objects, EndpointSlices, virtual IP routing, ready endpoints, and Pod networking.

Every flow includes topology and sequence views, a manifest view, step-by-step playback, a component inspector, jumpable scenarios, a searchable component atlas, and an event log. Steps link to the official Kubernetes documentation they explain.

Each step has pre-generated English narration from **Kokoro-82M v1.0**, using the American English `af_heart` voice. Visitors download only the selected step's MP3, not a model, and no text is sent to a speech service. Audio begins only after the user selects **Play narration**; pause, resume, stop, and a readable transcript are provided. Once started, narration follows newly selected steps while cancelling the prior audio first. Guided playback waits for loading and speech to finish. Browsers without audio playback show the transcript as a fallback; loading and permission failures are reported explicitly.

## Regenerating narration

Install [FFmpeg](https://ffmpeg.org/download.html) and put `ffmpeg` on PATH, then run `npm run narration:generate` after installing the development dependencies. The generator downloads the [v1.0 ONNX model](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) once and synthesizes locally on the CPU with `q8` weights. It generates all steps without truncating long transcripts and writes compressed MP3s under `public/narration/` and a matching `src/narrationAssets.json`. Include both in the same change when editing step text or pronunciation rules. Existing content-matched audio is reused; model weights are not shipped with the site.

Pronunciations are controlled with IPA overrides in `scripts/pronunciations.mjs`, separate from the unchanged transcript and command spelling. Kubernetes uses **koo-ber-NET-eez**, kubectl uses **cube control**, kubelet uses **cube-let**, and etcd uses **ET-see-dee**. Compound resource names are separated into spoken words, and networking/API initialisms are spelled out. English usage varies for Kubernetes and kubectl; these are consistent narration choices, not claims that alternatives are incorrect.

Research references: [English Kubernetes and kubectl pronunciation variants](https://speaktechenglish.com/how-to-pronounce-kubernetes/), [etcd's official pronunciation](https://etcd.io/docs/v3.5/faq/#how-do-you-pronounce-etcd), and [Kokoro's English generation documentation](https://github.com/hexgrad/kokoro/blob/main/kokoro.js/README.md). Kokoro's weights and inference library are Apache-2.0 licensed; see the [model card](https://huggingface.co/hexgrad/Kokoro-82M) for training-data attribution.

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

The Pages build sets `ONNXRUNTIME_NODE_INSTALL_CUDA=skip` during dependency installation: it publishes the pre-generated recordings and does not need GPU inference binaries. CPU audio generation remains available.

## Screenshots

- [Desktop trace](docs/screenshots/kubernetes-desktop.png)
- [Mobile vertical trace](docs/screenshots/kubernetes-mobile.png)
- [Desktop voice guide](docs/screenshots/kubernetes-voice-desktop.png)
- [Mobile voice guide](docs/screenshots/kubernetes-voice-mobile.png)
- [Spark reference — topology](docs/screenshots/reference-spark-topology.png)
- [Spark reference — sequence](docs/screenshots/reference-spark-sequence.png)
