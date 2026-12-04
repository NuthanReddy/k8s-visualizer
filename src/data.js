export const officialSources = {
  architecture: {
    label: "Kubernetes cluster architecture",
    url: "https://kubernetes.io/docs/concepts/architecture/",
  },
  controller: {
    label: "Kubernetes controllers",
    url: "https://kubernetes.io/docs/concepts/architecture/controller/",
  },
  deployment: {
    label: "Kubernetes Deployments",
    url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
  },
  pod: {
    label: "Kubernetes Pods",
    url: "https://kubernetes.io/docs/concepts/workloads/pods/",
  },
  podLifecycle: {
    label: "Pod lifecycle",
    url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/",
  },
  nodes: {
    label: "Kubernetes Nodes",
    url: "https://kubernetes.io/docs/concepts/architecture/nodes/",
  },
  service: {
    label: "Kubernetes Services",
    url: "https://kubernetes.io/docs/concepts/services-networking/service/",
  },
  endpointSlices: {
    label: "EndpointSlices",
    url: "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/",
  },
  scheduler: {
    label: "Kubernetes Scheduler",
    url: "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/",
  },
  probes: {
    label: "Liveness, readiness and startup probes",
    url: "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/",
  },
  virtualIps: {
    label: "Virtual IPs and Service proxies",
    url: "https://kubernetes.io/docs/reference/networking/virtual-ips/",
  },
  sourceRepo: {
    label: "Kubernetes source",
    url: "https://github.com/kubernetes/kubernetes",
  },
};

export const components = [
  {
    id: "kubectl",
    label: "kubectl",
    short: "CLI",
    plane: "CLIENT",
    icon: "terminal",
    color: "#71e6c7",
    summary: "Converts a human command into Kubernetes API requests.",
    detail:
      "kubectl is a client, not a cluster component. It reads kubeconfig, authenticates to the API server, and submits resource-oriented requests; controllers implement the requested state.",
    source: officialSources.architecture,
  },
  {
    id: "api",
    label: "kube-apiserver",
    short: "API SERVER",
    plane: "CONTROL PLANE",
    icon: "server",
    color: "#6aa9ff",
    summary: "The front end and shared coordination point for the Kubernetes control plane.",
    detail:
      "All persisted cluster state passes through the Kubernetes API. The API server authenticates, authorizes, mutates, validates, converts, and persists API operations, then streams watch events to clients.",
    source: officialSources.architecture,
  },
  {
    id: "etcd",
    label: "etcd",
    short: "STATE",
    plane: "CONTROL PLANE",
    icon: "database",
    color: "#a78bfa",
    summary: "Consistent, highly available storage for all persisted cluster objects.",
    detail:
      "etcd is the backing store used by standard Kubernetes control planes. Controllers do not read from etcd directly; they reconcile through the API server.",
    source: officialSources.architecture,
  },
  {
    id: "controller",
    label: "kube-controller-manager",
    short: "CONTROLLERS",
    plane: "CONTROL PLANE",
    icon: "repeat",
    color: "#f6bd60",
    summary: "Runs control loops that move observed state toward desired state.",
    detail:
      "Controllers watch resource kinds and send useful changes to the API server. The manager process hosts many logically separate controllers, including Deployment, ReplicaSet, Node, Job, and endpoint controllers.",
    source: officialSources.controller,
  },
  {
    id: "scheduler",
    label: "kube-scheduler",
    short: "SCHEDULER",
    plane: "CONTROL PLANE",
    icon: "git",
    color: "#f39ad8",
    summary: "Chooses a node for each newly created Pod without a node assignment.",
    detail:
      "The scheduler watches unscheduled Pods, filters candidate Nodes, scores the feasible Nodes, and writes the chosen binding through the API server.",
    source: officialSources.scheduler,
  },
  {
    id: "kubelet",
    label: "kubelet",
    short: "NODE AGENT",
    plane: "NODE",
    icon: "activity",
    color: "#64d7ff",
    summary: "Reconciles the PodSpecs assigned to a node into running containers.",
    detail:
      "The kubelet is a node agent. It watches assigned Pods, prepares volumes and networking, asks the container runtime to run containers, executes probes, and reports Node and Pod status.",
    source: officialSources.architecture,
  },
  {
    id: "runtime",
    label: "Container runtime",
    short: "CRI",
    plane: "NODE",
    icon: "box",
    color: "#b4e36d",
    summary: "Pulls images and runs or stops containers through the Container Runtime Interface.",
    detail:
      "Kubernetes delegates the container lifecycle to a CRI-compatible runtime such as containerd or CRI-O. The runtime owns container processes, not the Pod object.",
    source: officialSources.architecture,
  },
  {
    id: "pod",
    label: "Pod",
    short: "WORKLOAD",
    plane: "NODE",
    icon: "boxes",
    color: "#63e6be",
    summary: "The smallest deployable unit: one or more co-scheduled containers.",
    detail:
      "A Pod groups one or more containers with shared networking, scheduling, and storage context. A controller generally creates and replaces Pods; direct long-lived Pod management is uncommon.",
    source: officialSources.pod,
  },
  {
    id: "deployment",
    label: "Deployment",
    short: "CONTROLLER",
    plane: "API OBJECT",
    icon: "layers",
    color: "#7aa7ff",
    summary: "Declares how many replica Pods should exist and how they should roll out.",
    detail:
      "A Deployment manages ReplicaSets, which manage Pods. Changing the Pod template creates a new ReplicaSet; a rolling update scales the new ReplicaSet up while scaling the old one down.",
    source: officialSources.deployment,
  },
  {
    id: "replicaset",
    label: "ReplicaSet",
    short: "CONTROLLER",
    plane: "API OBJECT",
    icon: "copy",
    color: "#f6bd60",
    summary: "Maintains a stable set of replica Pods at any given time.",
    detail:
      "A ReplicaSet ensures that a specified number of Pod replicas is running. Deployments normally own and update ReplicaSets; users should not manage those ReplicaSets directly.",
    source: officialSources.deployment,
  },
  {
    id: "service",
    label: "Service",
    short: "NETWORK API",
    plane: "API OBJECT",
    icon: "network",
    color: "#c084fc",
    summary: "Provides a stable virtual endpoint for a changing set of Pod backends.",
    detail:
      "A Service selects Pods, typically by labels, and decouples clients from changing Pod names and addresses. Its ClusterIP is implemented by cluster networking software.",
    source: officialSources.service,
  },
  {
    id: "endpointslice",
    label: "EndpointSlice",
    short: "DISCOVERY",
    plane: "API OBJECT",
    icon: "route",
    color: "#fb7185",
    summary: "Tracks addresses and readiness for the backends behind a Service.",
    detail:
      "EndpointSlice objects contain references to Pod or other backend addresses plus port and readiness data. They update as matching Pods appear, disappear, or become ready.",
    source: officialSources.endpointSlices,
  },
  {
    id: "proxy",
    label: "Service proxy / dataplane",
    short: "NETWORK",
    plane: "NODE / CNI",
    icon: "shuffle",
    color: "#f59e0b",
    summary: "Routes a Service address to one of its current ready backends.",
    detail:
      "A cluster may implement Service routing with kube-proxy or a CNI/eBPF dataplane that replaces it. kube-proxy is therefore not required on every node in every architecture.",
    source: officialSources.virtualIps,
  },
  {
    id: "dns",
    label: "CoreDNS",
    short: "ADD-ON",
    plane: "CLUSTER ADD-ON",
    icon: "radar",
    color: "#38bdf8",
    summary: "Resolves Kubernetes Service DNS names inside the cluster.",
    detail:
      "CoreDNS is commonly deployed as a cluster add-on. It publishes stable names that resolve to Service addresses, while the Service dataplane handles packet routing.",
    source: officialSources.service,
  },
];

const componentNode = (componentId, id, x, y, overrides = {}) => ({
  id,
  componentId,
  x,
  y,
  ...overrides,
});

export const flows = [
  {
    id: "cluster-architecture",
    title: "Cluster architecture",
    eyebrow: "CONTROL PLANE + DATA PLANE",
    mode: "ARCHITECTURE",
    accent: "#71e6c7",
    duration: "4 min",
    description:
      "Follow one desired-state declaration from a client through the control plane and onto a worker node.",
    takeaway:
      "The API server is the front door. Components coordinate by watching objects and writing new state through that API—not by sharing a database.",
    nodes: [
      componentNode("kubectl", "cli", 52, 72),
      componentNode("api", "api", 292, 72),
      componentNode("etcd", "etcd", 568, 72),
      componentNode("controller", "controllers", 292, 250),
      componentNode("scheduler", "scheduler", 568, 250),
      componentNode("kubelet", "kubelet", 842, 105),
      componentNode("runtime", "runtime", 842, 285),
      componentNode("pod", "pod", 568, 420),
      componentNode("proxy", "proxy", 842, 435),
    ],
    steps: [
      {
        title: "Declare a desired object",
        from: "cli",
        to: "api",
        event: "POST Deployment",
        protocol: "HTTPS / JSON",
        summary:
          "kubectl translates the manifest into a Kubernetes API request and sends it to kube-apiserver.",
        detail:
          "kubectl is a client. It does not create containers itself, and it does not bypass the API to update controllers or nodes.",
        command: "kubectl apply -f deployment.yaml",
        expected: "Deployment request accepted by the API",
        watch: "apiVersion · kind · metadata · spec",
        checkpoint: "Intent enters the cluster",
        source: officialSources.architecture,
      },
      {
        title: "Authenticate, authorize, admit",
        from: "api",
        to: "etcd",
        event: "persist object",
        protocol: "gRPC",
        summary:
          "The API server processes the request and, if valid and admitted, persists the object in the cluster store.",
        detail:
          "Admission can mutate or reject an object. After validation and persistence, other control-plane clients can observe the new resource version.",
        command: "HTTP 201 · resourceVersion: 184209",
        expected: "One durable API object, not a running Pod yet",
        watch: "authentication · authorization · admission · validation",
        checkpoint: "Desired state is durable",
        source: officialSources.architecture,
      },
      {
        title: "Controller observes the watch stream",
        from: "api",
        to: "controllers",
        event: "ADDED Deployment",
        protocol: "watch / JSON",
        summary:
          "A built-in controller receives the new object from the API server watch stream.",
        detail:
          "Controllers are control loops. They compare the desired state they observe with the objects they are responsible for managing.",
        command: "GET /apis/apps/v1/deployments?watch=1",
        expected: "Deployment controller enqueues reconciliation",
        watch: "spec.replicas=3 · generation=1",
        checkpoint: "Observation enters a control loop",
        source: officialSources.controller,
      },
      {
        title: "Controller reconciles child state",
        from: "controllers",
        to: "api",
        event: "CREATE child resources",
        protocol: "HTTPS / JSON",
        summary:
          "The controller writes child resources that move observed state toward the desired replica count.",
        detail:
          "A Deployment controller manages ReplicaSets. The ReplicaSet controller then manages the Pods that a Deployment needs.",
        command: "POST ReplicaSet → POST 3 Pods",
        expected: "Child objects exist with ownerReferences",
        watch: "replicas: 3 desired · 0 ready",
        checkpoint: "Control loop closes through the API",
        source: officialSources.controller,
      },
      {
        title: "Scheduler watches unscheduled Pods",
        from: "api",
        to: "scheduler",
        event: "ADDED Pod",
        protocol: "watch / JSON",
        summary:
          "kube-scheduler receives Pods whose spec has no assigned node.",
        detail:
          "Scheduling happens once for a Pod. Filtering and scoring consider resources, constraints, affinity, data locality, and policy.",
        command: 'pod.spec.nodeName == ""',
        expected: "Feasible nodes are ranked",
        watch: "Pending · scheduling queue · filters · scores",
        checkpoint: "Placement is still undecided",
        source: officialSources.scheduler,
      },
      {
        title: "Bind the selected Node",
        from: "scheduler",
        to: "api",
        event: "POST binding",
        protocol: "HTTPS / JSON",
        summary:
          "The scheduler writes its selected node assignment back to the API server.",
        detail:
          "The Node is chosen by the scheduler; the scheduler does not start the container process.",
        command: "Pod 8f2d → worker-a",
        expected: "pod.spec.nodeName becomes worker-a",
        watch: "nodeName · nominatedNodeName · scheduling gates",
        checkpoint: "Placement becomes desired state",
        source: officialSources.scheduler,
      },
      {
        title: "Kubelet discovers assigned Pods",
        from: "api",
        to: "kubelet",
        event: "watch PodSpec",
        protocol: "watch / JSON",
        summary:
          "The kubelet sees the Pod assignment for its Node and begins local reconciliation.",
        detail:
          "The kubelet prepares volumes and sandbox networking, pulls images, and drives its runtime using the CRI.",
        command: "syncPod → worker-a Pod 8f2d",
        expected: "Local sandbox and container work begins",
        watch: "Pod UID · containers · volumes · probes",
        checkpoint: "Desired object reaches a node",
        source: officialSources.architecture,
      },
      {
        title: "Runtime starts the container",
        from: "kubelet",
        to: "runtime",
        event: "RunPodSandbox + CreateContainer",
        protocol: "CRI / gRPC",
        summary:
          "A CRI-compatible runtime creates the sandbox and starts the declared containers.",
        detail:
          "containerd, CRI-O, or another CRI implementation owns process execution. Kubernetes owns the desired Pod object.",
        command: "CreateContainer(image, env, mounts)",
        expected: "Container processes are running",
        watch: "image · sandbox · mounts · restart policy",
        checkpoint: "Intent becomes compute",
        source: officialSources.architecture,
      },
      {
        title: "Runtime result appears in Pod status",
        from: "kubelet",
        to: "api",
        event: "PATCH Pod status",
        protocol: "HTTPS / JSON",
        summary:
          "The kubelet reports the observed state and condition transitions for the Pod.",
        detail:
          "Spec is desired state and status is observed state. Containers can be running while readiness remains false.",
        command: "status.phase=Running · Ready=True",
        expected: "Controllers and clients see current state",
        watch: "phase · containerStatuses · conditions",
        checkpoint: "Observation returns to the control plane",
        source: officialSources.podLifecycle,
      },
      {
        title: "Service dataplane prepares routing",
        from: "api",
        to: "proxy",
        event: "watch Service + EndpointSlice",
        protocol: "watch / rules",
        summary:
          "Service-capable networking observes stable service endpoints and programs local forwarding rules.",
        detail:
          "A cluster can use kube-proxy or an eBPF/CNI dataplane. The concrete implementation varies while the Service API remains stable.",
        command: "ClusterIP 10.96.12.40 → ready Pod IPs",
        expected: "Traffic can find a current backend",
        watch: "ports · protocol · endpoints · readiness",
        checkpoint: "Stable network identity maps to Pods",
        source: officialSources.virtualIps,
      },
      {
        title: "Request reaches the workload",
        from: "proxy",
        to: "pod",
        event: "DNAT + route",
        protocol: "TCP / UDP / SCTP",
        summary:
          "The Service dataplane sends traffic to a ready backend Pod IP and application port.",
        detail:
          "Pods remain ephemeral. Service discovery and endpoint updates let clients avoid knowing each replica's address.",
        command: "10.96.12.40:80 → 10.244.2.18:8080",
        expected: "The selected Pod handles the request",
        watch: "endpoint readiness · source/destination",
        checkpoint: "The loop is usable by clients",
        source: officialSources.service,
      },
    ],
    manifestLabel: "DECLARATION",
    manifest: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example/web:v2
          ports:
            - containerPort: 8080`,
  },
  {
    id: "deployment-rollout",
    title: "Deployment rollout",
    eyebrow: "WORKLOAD LIFECYCLE",
    mode: "ROLLING UPDATE",
    accent: "#6aa9ff",
    duration: "3 min",
    description:
      "See how a changed Pod template becomes a new ReplicaSet and a controlled transition between old and new Pods.",
    takeaway:
      "A Deployment owns ReplicaSets, and ReplicaSets own Pods. Kubernetes rolls the ownership graph forward while keeping the desired capacity available.",
    nodes: [
      componentNode("kubectl", "operator", 46, 68, { label: "kubectl apply" }),
      componentNode("api", "api", 286, 68),
      componentNode("etcd", "etcd", 554, 68),
      componentNode("deployment", "deployment", 286, 246),
      componentNode("replicaset", "new-rs", 554, 246, { label: "ReplicaSet · v2", badge: "NEW" }),
      componentNode("replicaset", "old-rs", 554, 410, { label: "ReplicaSet · v1", badge: "OLD" }),
      componentNode("scheduler", "scheduler", 814, 64),
      componentNode("kubelet", "kubelet", 814, 242),
      componentNode("pod", "pod-a", 814, 410, { label: "Pod · v2", badge: "READY" }),
      componentNode("pod", "pod-b", 286, 410, { label: "Pod · v1", badge: "DRAINING" }),
    ],
    steps: [
      {
        title: "Change the desired Pod template",
        from: "operator",
        to: "api",
        event: "PATCH Deployment",
        protocol: "HTTPS / YAML → JSON",
        summary:
          "An updated container image changes the Deployment's Pod template and starts a new rollout.",
        detail:
          "Scaling a Deployment does not require a new rollout. A rollout is triggered by changing spec.template.",
        command: "kubectl set image deployment/web web=web:v2",
        expected: "Deployment generation advances",
        watch: "spec.template.spec.containers[].image",
        checkpoint: "New desired revision",
        source: officialSources.deployment,
      },
      {
        title: "Store the Deployment revision",
        from: "api",
        to: "etcd",
        event: "commit apps/v1 Deployment",
        protocol: "gRPC",
        summary:
          "The API server persists the updated Deployment as a new resource version.",
        detail:
          "The Deployment exists as desired state. No controller creates a Pod by reaching directly into a node.",
        command: "generation: 4 · resourceVersion: 99231",
        expected: "A durable new template is visible",
        watch: "template hash · generation · managedFields",
        checkpoint: "Template persisted",
        source: officialSources.architecture,
      },
      {
        title: "Deployment controller detects drift",
        from: "api",
        to: "deployment",
        event: "MODIFIED Deployment",
        protocol: "watch / JSON",
        summary:
          "The Deployment controller compares the new template with current ReplicaSets and rollout limits.",
        detail:
          "It selects an existing ReplicaSet with the same Pod template or asks for a new one.",
        command: "desired: 3 · current: old=3 new=0",
        expected: "A rollout plan is calculated",
        watch: "maxSurge · maxUnavailable · progressDeadlineSeconds",
        checkpoint: "Controller computes a delta",
        source: officialSources.controller,
      },
      {
        title: "Create a new ReplicaSet",
        from: "deployment",
        to: "new-rs",
        event: "CREATE ReplicaSet · hash c6f8",
        protocol: "API write",
        summary:
          "The Deployment controller creates a new ReplicaSet keyed to the updated Pod template hash.",
        detail:
          "The old ReplicaSet is retained during and after rollout so a rollback can scale an earlier revision back up.",
        command: "POST /apis/apps/v1/namespaces/default/replicasets",
        expected: "New ReplicaSet exists at 0 replicas",
        watch: "pod-template-hash · ownerReference · revision",
        checkpoint: "New ownership branch appears",
        source: officialSources.deployment,
      },
      {
        title: "ReplicaSet controller creates Pods",
        from: "new-rs",
        to: "scheduler",
        event: "CREATE Pod v2",
        protocol: "API watch + write",
        summary:
          "The ReplicaSet controller scales the new revision within surge and availability limits.",
        detail:
          "Pods created by the new ReplicaSet enter the scheduler queue without a node assignment.",
        command: "old=2 ready · new=1 pending",
        expected: "A replacement Pod is pending",
        watch: "desired · current · ready · available",
        checkpoint: "Replacement capacity begins",
        source: officialSources.deployment,
      },
      {
        title: "Scheduler binds each new Pod",
        from: "scheduler",
        to: "kubelet",
        event: "POST binding",
        protocol: "API object",
        summary:
          "Each pending v2 Pod is placed on a feasible Node; its kubelet then observes the assignment.",
        detail:
          "A Pod is scheduled once. If it is replaced, the replacement is a different Pod UID and can land on another Node.",
        command: "web-c6f8…  → worker-b",
        expected: "Node assignment becomes desired state",
        watch: "requests · affinity · taints · topology",
        checkpoint: "Pod placement recorded",
        source: officialSources.podLifecycle,
      },
      {
        title: "Kubelet starts the v2 container",
        from: "kubelet",
        to: "pod-a",
        event: "Pull + start v2",
        protocol: "CRI / gRPC",
        summary:
          "The node reconciles the assigned Pod: networking, volumes, image pull, then containers.",
        detail:
          "Running and Ready are different conditions. A startup or readiness probe can keep a Pod out of Service endpoints.",
        command: "container.image=registry.example/web:v2",
        expected: "Pod phase Running; readiness pending",
        watch: "container state · restart count · probe status",
        checkpoint: "New revision is executing",
        source: officialSources.podLifecycle,
      },
      {
        title: "Readiness unlocks capacity",
        from: "pod-a",
        to: "deployment",
        event: "Ready=True via Pod status",
        protocol: "API + controller watch",
        summary:
          "The kubelet reports readiness; the new ReplicaSet and Deployment reflect the available replica.",
        detail:
          "After the new replica is available, the controller may scale the old ReplicaSet down while continuing the rolling update.",
        command: "new=1 available · old=2 available",
        expected: "At least maxUnavailable availability is preserved",
        watch: "Ready · availableReplicas · updatedReplicas",
        checkpoint: "Capacity is safe to transition",
        source: officialSources.probes,
      },
      {
        title: "Scale down the old revision",
        from: "deployment",
        to: "old-rs",
        event: "PATCH old ReplicaSet",
        protocol: "API write",
        summary:
          "The rollout controller decreases the old ReplicaSet as new replicas become available.",
        detail:
          "The rollout completes when the new ReplicaSet provides the desired number of updated, ready, and available replicas.",
        command: "old=1 → 0 · new=2 → 3",
        expected: "All requests can be served by v2",
        watch: "available=3 · unavailable=0 · complete=True",
        checkpoint: "Rollout converges",
        source: officialSources.deployment,
      },
      {
        title: "Publish rollout status",
        from: "deployment",
        to: "operator",
        event: "Deployment condition update",
        protocol: "watch / CLI output",
        summary:
          "The Deployment status reaches the client, showing that the new revision has converged.",
        detail:
          "A successful status is a control-loop observation—not a separate imperative deployment engine finishing a script.",
        command: "deployment \"web\" successfully rolled out",
        expected: "3 / 3 replicas updated and available",
        watch: "observedGeneration · updatedReplicas · availableReplicas",
        checkpoint: "Desired equals observed",
        source: officialSources.deployment,
      },
    ],
    manifestLabel: "ROLLOUT DECLARATION",
    manifest: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example/web:v2
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8080`,
  },
  {
    id: "pod-recovery",
    title: "Pod lifecycle & recovery",
    eyebrow: "SELF-HEALING",
    mode: "FAILURE RECOVERY",
    accent: "#f6bd60",
    duration: "3 min",
    description:
      "Distinguish Pod phases, container restarts, and controller-driven replacement when a node fails.",
    takeaway:
      "The kubelet can restart a container. A failed or unreachable node cannot preserve a Pod UID; a controller replaces it with a new Pod instead.",
    nodes: [
      componentNode("deployment", "deployment", 48, 70),
      componentNode("replicaset", "replicaset", 300, 70),
      componentNode("pod", "pod-old", 550, 70, { label: "Pod · UID 41aa", badge: "RUNNING" }),
      componentNode("scheduler", "scheduler", 300, 250),
      componentNode("kubelet", "kubelet-a", 550, 250, { label: "kubelet · node-a" }),
      componentNode("runtime", "runtime-a", 812, 250, { label: "runtime · node-a" }),
      componentNode("kubelet", "kubelet-b", 550, 430, { label: "kubelet · node-b", badge: "HEALTHY" }),
      componentNode("pod", "pod-new", 812, 430, { label: "Pod · UID 92fc", badge: "REPLACEMENT" }),
      componentNode("api", "api", 48, 260),
    ],
    steps: [
      {
        title: "Pending: accepted, not ready",
        from: "deployment",
        to: "replicaset",
        event: "desired replicas = 3",
        protocol: "controller reconciliation",
        summary:
          "A controller creates a Pod API object. Pending can mean unscheduled, image pulling, or local setup.",
        detail:
          "Pending is a Pod phase, not a diagnosis. Scheduling gates, image pulls, volumes, and sandbox setup can all occur before Running.",
        command: "kubectl get pods → 0/1 Pending",
        expected: "The Pod has been accepted by the cluster",
        watch: "phase · scheduled condition · container state",
        checkpoint: "Accepted into cluster state",
        source: officialSources.podLifecycle,
      },
      {
        title: "Binding chooses node-a once",
        from: "replicaset",
        to: "scheduler",
        event: "CREATE unscheduled Pod",
        protocol: "API watch",
        summary:
          "The scheduler filters and scores Nodes, then binds this specific Pod UID to node-a.",
        detail:
          "A Pod is scheduled only once. Its nodeName does not move to another Node; a replacement Pod receives a new UID.",
        command: "Pod UID 41aa → node-a",
        expected: "Pod now carries nodeName: node-a",
        watch: "spec.nodeName · conditions · nominatedNodeName",
        checkpoint: "One-time placement",
        source: officialSources.podLifecycle,
      },
      {
        title: "Kubelet moves it toward Running",
        from: "scheduler",
        to: "kubelet-a",
        event: "watch assigned PodSpec",
        protocol: "API watch",
        summary:
          "Kubelet on node-a prepares storage and networking, then starts the declared containers through the runtime.",
        detail:
          "Running means at least one primary container is running or restarting. It does not mean the application is ready for traffic.",
        command: "phase=Running · 0/1 Ready",
        expected: "At least one container is running",
        watch: "init containers · app containers · image pull",
        checkpoint: "Compute has started",
        source: officialSources.podLifecycle,
      },
      {
        title: "Running is not the same as Ready",
        from: "kubelet-a",
        to: "pod-old",
        event: "probe + status loop",
        protocol: "local checks + API status",
        summary:
          "A readiness probe can keep a running Pod out of Service endpoints until the application accepts traffic.",
        detail:
          "Liveness asks whether the process should be restarted; readiness asks whether traffic should be sent; startup probes protect slow initialization.",
        command: "GET /health/ready → 200",
        expected: "Ready condition becomes True",
        watch: "readiness gates · probe timing · conditions",
        checkpoint: "Application is serveable",
        source: officialSources.probes,
      },
      {
        title: "Container crashes; kubelet retries locally",
        from: "pod-old",
        to: "runtime-a",
        event: "restart container",
        protocol: "CRI / gRPC",
        summary:
          "The kubelet observes a failed container and may restart that container inside the same Pod sandbox.",
        detail:
          "Repeated starts use exponential backoff. The Pod and UID can remain unchanged while container restartCount increases.",
        command: "CrashLoopBackOff · restartCount: 5",
        expected: "Container restarts with Pod UID 41aa",
        watch: "lastState.terminated · restartPolicy · backoff",
        checkpoint: "Container-level recovery",
        source: officialSources.podLifecycle,
        tone: "warning",
      },
      {
        title: "Node heartbeat disappears",
        from: "kubelet-a",
        to: "api",
        event: "lease not renewed",
        protocol: "control-plane observation",
        summary:
          "The node controller observes missing Node status and eventually marks the Pods for removal.",
        detail:
          "Pod phase and Node condition are not instant truth. Timeouts and cluster policy determine how quickly an unreachable node is treated as unhealthy.",
        command: "Node node-a condition Ready=Unknown",
        expected: "Pod on node-a becomes unhealthy",
        watch: "Node lease · Ready condition · taints · tolerations",
        checkpoint: "Node-level failure",
        source: officialSources.nodes,
        tone: "danger",
      },
      {
        title: "Controller detects a replica deficit",
        from: "api",
        to: "replicaset",
        event: "Pod deletion observed",
        protocol: "watch / JSON",
        summary:
          "The ReplicaSet controller sees fewer usable Pods than the desired count and creates a replacement.",
        detail:
          "The old Pod is deleted or terminates. It is not moved between Nodes with the same identity.",
        command: "desired=3 · observed=2 → create 1 Pod",
        expected: "A new Pod UID is created",
        watch: "ownerReference · desired · current · available",
        checkpoint: "Controller restores redundancy",
        source: officialSources.controller,
        tone: "warning",
      },
      {
        title: "Replacement starts on node-b",
        from: "scheduler",
        to: "kubelet-b",
        event: "bind Pod UID 92fc",
        protocol: "API object",
        summary:
          "The scheduler chooses a currently feasible Node, and kubelet on node-b starts the replacement Pod.",
        detail:
          "The new Pod can share the same workload manifest and even the same generated name, but its UID is different.",
        command: "Pod UID 92fc → node-b",
        expected: "Replacement reaches Running / Ready",
        watch: "new UID · Ready condition · available replicas",
        checkpoint: "Workload is self-healed",
        source: officialSources.podLifecycle,
      },
      {
        title: "ReplicaSet converges again",
        from: "kubelet-b",
        to: "pod-new",
        event: "Ready=True",
        protocol: "Pod status",
        summary:
          "The replacement serves traffic and restores the desired replica count.",
        detail:
          "The higher-level desired state survived the disposable Pod instance; Kubernetes did not resurrect the old UID elsewhere.",
        command: "3 desired · 3 available · 0 unavailable",
        expected: "Observed state matches desired state",
        watch: "availableReplicas · Ready · EndpointSlice",
        checkpoint: "Availability restored",
        source: officialSources.controller,
      },
    ],
    manifestLabel: "RECOVERY-SAFE WORKLOAD",
    manifest: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example/api:v4
          livenessProbe:
            httpGet:
              path: /health/live
              port: 8080
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8080`,
  },
  {
    id: "service-traffic",
    title: "Service request path",
    eyebrow: "DISCOVERY + NETWORKING",
    mode: "REQUEST PATH",
    accent: "#c084fc",
    duration: "3 min",
    description:
      "Trace a Service name from cluster DNS to EndpointSlices and then through the node dataplane to a ready Pod.",
    takeaway:
      "DNS resolves a stable Service name. EndpointSlices track changing backends. The installed networking implementation forwards the packet to a ready Pod.",
    nodes: [
      componentNode("pod", "client", 46, 70, { label: "Client Pod" }),
      componentNode("dns", "dns", 300, 70),
      componentNode("service", "service", 554, 70),
      componentNode("api", "api", 812, 70),
      componentNode("endpointslice", "endpoints", 812, 250),
      componentNode("controller", "endpoint-controller", 554, 250, {
        label: "EndpointSlice controller",
      }),
      componentNode("proxy", "dataplane", 300, 250),
      componentNode("pod", "pod-a", 554, 430, { label: "Pod · 10.244.1.9", badge: "READY" }),
      componentNode("pod", "pod-b", 812, 430, { label: "Pod · 10.244.2.18", badge: "READY" }),
    ],
    steps: [
      {
        title: "Create a stable Service endpoint",
        from: "service",
        to: "api",
        event: "POST Service",
        protocol: "HTTPS / JSON",
        summary:
          "A Service declares a selector, Service port, and target Pod port without requiring stable Pod addresses.",
        detail:
          "Pods selected by the Service can scale, roll, or be replaced while clients keep the same Service name and virtual IP.",
        command: "kubectl apply -f service.yaml",
        expected: "A ClusterIP is allocated",
        watch: "selector · port · targetPort · clusterIP",
        checkpoint: "Stable API abstraction exists",
        source: officialSources.service,
      },
      {
        title: "Endpoint controller watches Pods",
        from: "api",
        to: "endpoint-controller",
        event: "watch Pod + Service labels",
        protocol: "watch / JSON",
        summary:
          "The EndpointSlice controller observes matching Pods and their readiness conditions.",
        detail:
          "Matching labels select the set. Readiness determines whether a backend is eligible for normal Service traffic.",
        command: "selector: app=web",
        expected: "Ready matching backends are identified",
        watch: "labels · Ready · serving · terminating",
        checkpoint: "Desired endpoint set is known",
        source: officialSources.endpointSlices,
      },
      {
        title: "EndpointSlices publish backend data",
        from: "endpoint-controller",
        to: "endpoints",
        event: "CREATE / PATCH EndpointSlice",
        protocol: "API object",
        summary:
          "The controller records Pod addresses, target ports, and endpoint readiness in EndpointSlices.",
        detail:
          "The Service API and discovery data are control-plane resources. Data-plane packet handling still comes from networking software on the Nodes.",
        command: "endpoints: 10.244.1.9 · 10.244.2.18",
        expected: "Dataplane clients can watch backend updates",
        watch: "addresses · ports · conditions.ready · targetRef",
        checkpoint: "Current backend inventory exists",
        source: officialSources.endpointSlices,
      },
      {
        title: "Client resolves the Service name",
        from: "client",
        to: "dns",
        event: "A / AAAA web.default.svc",
        protocol: "DNS / UDP or TCP",
        summary:
          "A client Pod asks cluster DNS for the Service hostname.",
        detail:
          "The fully qualified form is service.namespace.svc.cluster-domain. DNS points clients to the Service's cluster address, not changing Pod IPs.",
        command: "getent hosts web.default.svc.cluster.local",
        expected: "10.96.45.12 is returned",
        watch: "search domains · Service namespace · address family",
        checkpoint: "Name resolves to stable address",
        source: officialSources.service,
      },
      {
        title: "Dataplane observes Service endpoints",
        from: "endpoints",
        to: "dataplane",
        event: "sync virtual IP rules",
        protocol: "watch / programming",
        summary:
          "The cluster's Service dataplane watches EndpointSlices and programs mapping rules.",
        detail:
          "kube-proxy may implement this with iptables, IPVS, or nftables; some CNI integrations implement equivalent behavior with eBPF.",
        command: "10.96.45.12:80 → [ready endpoints]",
        expected: "Current routing rules are installed",
        watch: "protocol · ports · endpoint groups · external policies",
        checkpoint: "Forwarding path is programmed",
        source: officialSources.virtualIps,
      },
      {
        title: "Client opens the Service address",
        from: "client",
        to: "dataplane",
        event: "connect 10.96.45.12:80",
        protocol: "TCP SYN",
        summary:
          "Traffic to the virtual Service IP is intercepted by the node's Service implementation.",
        detail:
          "The destination is selected from current ready endpoints according to the dataplane implementation and session-affinity policy.",
        command: "10.244.3.7:51824 → 10.96.45.12:80",
        expected: "One ready backend is chosen",
        watch: "source NAT · conntrack · session affinity",
        checkpoint: "Stable address becomes concrete route",
        source: officialSources.virtualIps,
      },
      {
        title: "Forward to a ready Pod",
        from: "dataplane",
        to: "pod-b",
        event: "route to endpoint",
        protocol: "Pod network / TCP",
        summary:
          "The dataplane forwards the packet to a Pod IP and the Service targetPort.",
        detail:
          "The Pod remains responsible for handling the application protocol. Network policy or another control can still permit or deny the flow.",
        command: "10.96.45.12:80 → 10.244.2.18:8080",
        expected: "The selected Pod receives the request",
        watch: "Pod IP · targetPort · network policy · health",
        checkpoint: "Request reaches workload",
        source: officialSources.service,
      },
      {
        title: "Readiness changes the endpoint set",
        from: "pod-a",
        to: "endpoints",
        event: "Ready=False",
        protocol: "Pod status + EndpointSlice update",
        summary:
          "If a Pod becomes unready, EndpointSlices update and the dataplane stops using it for normal Service traffic.",
        detail:
          "An unready Pod can still be running. Readiness controls traffic eligibility, while liveness can cause the kubelet to restart a container.",
        command: "conditions.ready: false",
        expected: "Only healthy endpoints remain selectable",
        watch: "readiness probe · endpoint conditions · update latency",
        checkpoint: "Discovery follows observed health",
        source: officialSources.probes,
        tone: "warning",
      },
    ],
    manifestLabel: "SERVICE DECLARATION",
    manifest: `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - name: http
      protocol: TCP
      port: 80
      targetPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example/web:v2`,
  },
];

export const scenarios = [
  {
    id: "pending-pod",
    title: "Pending Pod",
    summary: "Separate image pulling, scheduling, and local setup.",
    flowId: "pod-recovery",
    step: 0,
    badge: "TRIAGE",
    source: officialSources.podLifecycle,
  },
  {
    id: "crash-loop",
    title: "CrashLoopBackOff",
    summary: "The same Pod UID, a restarting container, and exponential backoff.",
    flowId: "pod-recovery",
    step: 4,
    badge: "CONTAINER",
    source: officialSources.podLifecycle,
  },
  {
    id: "node-lost",
    title: "Node unavailable",
    summary: "A controller creates a replacement instead of moving a Pod identity.",
    flowId: "pod-recovery",
    step: 5,
    badge: "RECOVERY",
    source: officialSources.nodes,
  },
  {
    id: "rolling-update",
    title: "Rolling update",
    summary: "New ReplicaSet capacity appears before the old revision disappears.",
    flowId: "deployment-rollout",
    step: 3,
    badge: "ROLLOUT",
    source: officialSources.deployment,
  },
  {
    id: "no-ready-endpoints",
    title: "No ready endpoints",
    summary: "A running workload can still be absent from Service traffic.",
    flowId: "service-traffic",
    step: 7,
    badge: "NETWORK",
    source: officialSources.endpointSlices,
  },
  {
    id: "service-timeout",
    title: "Service timeout",
    summary: "Resolve DNS, endpoint readiness, routing, and policy in that order.",
    flowId: "service-traffic",
    step: 3,
    badge: "DEBUG",
    source: officialSources.service,
  },
];

export const getFlow = (id) => flows.find((flow) => flow.id === id) ?? flows[0];
export const getComponent = (id) =>
  components.find((component) => component.id === id) ?? components[0];
