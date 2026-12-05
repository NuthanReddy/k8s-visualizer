// IPA overrides are used only for synthesis, never in the displayed transcript.
export const pronunciations = {
  Kubernetes: "kˌuːbɚnˈɛtiːz",
  K8s: "kˈeɪts",
  kubectl: "kjˈuːb kəntɹˈoʊl",
  kubelet: "kjˈuːblət",
  "kube-apiserver": "kjˈuːb ˌeɪ pˌiː ˈaɪ sˈɜːɹvɚ",
  "kube-controller-manager": "kjˈuːb kəntɹˈoʊlɚ mˈænɪdʒɚ",
  "kube-scheduler": "kjˈuːb skˈɛdʒuːlɚ",
  "kube-proxy": "kjˈuːb pɹˈɑːksi",
  kubeconfig: "kjˈuːb kˈɑːnfɪɡ",
  etcd: "ˈɛt siː diː",
  containerd: "kəntˈeɪnɚ dˈiː",
  "CRI-O": "sˌiː ˌɑːɹ ˌaɪ ˈoʊ",
  CRI: "sˌiː ˌɑːɹ ˈaɪ",
  CNI: "sˌiː ˌɛn ˈaɪ",
  CLI: "sˌiː ˌɛl ˈaɪ",
  API: "ˌeɪ pˌiː ˈaɪ",
  APIs: "ˌeɪ pˌiː ˈaɪz",
  DNS: "dˌiː ˌɛn ˈɛs",
  CoreDNS: "kˈɔːɹ dˌiː ˌɛn ˈɛs",
  TCP: "tˌiː sˌiː pˈiː",
  UDP: "jˌuː dˌiː pˈiː",
  SCTP: "ˌɛs sˌiː tˌiː pˈiː",
  HTTP: "ˌeɪtʃ tˌiː tˌiː pˈiː",
  HTTPS: "ˌeɪtʃ tˌiː tˌiː pˌiː ˈɛs",
  IP: "ˌaɪ pˈiː",
  IPs: "ˌaɪ pˈiːz",
  IPVS: "ˌaɪ pˌiː vˌiː ˈɛs",
  DNAT: "dˈiː nˈæt",
  NAT: "nˈæt",
  SYN: "sˈɪn",
  AAAA: "kwˈɑːd ˈeɪ",
  UID: "jˌuː ˌaɪ dˈiː",
  YAML: "jˈæməl",
  JSON: "dʒˈeɪsən",
  gRPC: "dʒˌiː ˌɑːɹ pˌiː sˈiː",
  eBPF: "ˌiː bˌiː pˌiː ˈɛf",
  ReplicaSet: "ɹˈɛplɪkə sˌɛt",
  ReplicaSets: "ɹˈɛplɪkə sˌɛts",
  EndpointSlice: "ˈɛndpɔɪnt slˌaɪs",
  EndpointSlices: "ˈɛndpɔɪnt slˌaɪsɪz",
  PodSpec: "pˈɑːd spˌɛk",
  PodSpecs: "pˈɑːd spˌɛks",
  ClusterIP: "klˈʌstɚ ˌaɪ pˈiː",
  CrashLoopBackOff: "kɹˈæʃ lˈuːp bˈæk ˈɔːf",
  ImagePullBackOff: "ˈɪmɪdʒ pˈʊl bˈæk ˈɔːf",
};

export const spokenTerms = {
  apiVersion: "A P I version",
  RunPodSandbox: "run pod sandbox",
  CreateContainer: "create container",
  availableReplicas: "available replicas",
  containerStatuses: "container statuses",
  lastState: "last state",
  managedFields: "managed fields",
  maxSurge: "maximum surge",
  maxUnavailable: "maximum unavailable",
  nodeName: "node name",
  nominatedNodeName: "nominated node name",
  observedGeneration: "observed generation",
  ownerReference: "owner reference",
  ownerReferences: "owner references",
  progressDeadlineSeconds: "progress deadline seconds",
  restartCount: "restart count",
  restartPolicy: "restart policy",
  targetPort: "target port",
  targetRef: "target reference",
  updatedReplicas: "updated replicas",
};

const byLowercase = new Map(
  [
    ...Object.entries(pronunciations).map(([term, phonemes]) => [term.toLowerCase(), { phonemes }]),
    ...Object.entries(spokenTerms).map(([term, spokenText]) => [term.toLowerCase(), { spokenText }]),
  ],
);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(
  `\\b(?:${[...Object.keys(pronunciations), ...Object.keys(spokenTerms)].sort((a, b) => b.length - a.length).map(escapeRegex).join("|")})\\b`,
  "gi",
);

export function pronunciationSegments(text) {
  const segments = [];
  let position = 0;
  for (const match of text.matchAll(pattern)) {
    if (position < match.index) segments.push({ text: text.slice(position, match.index) });
    segments.push({ text: match[0], ...byLowercase.get(match[0].toLowerCase()) });
    position = match.index + match[0].length;
  }
  if (position < text.length) segments.push({ text: text.slice(position) });
  return segments;
}
