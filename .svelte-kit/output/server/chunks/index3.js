import { w as writable } from "./index.js";
const activeTab = writable("dashboard");
const subnetInput = writable("");
const subnetResult = writable(null);
const subnetError = writable("");
const advancedOpen = writable(false);
const advancedFields = writable({
  gateway: "",
  reservedRange: "",
  dhcpScope: "",
  notes: ""
});
const vlsmParentBlock = writable("");
const vlsmRows = writable([
  { id: "1", label: "Subnet 1", hosts: "" },
  { id: "2", label: "Subnet 2", hosts: "" }
]);
const vlsmPlan = writable(null);
const vlsmError = writable("");
const configText = writable("");
const parsedNetworks = writable([]);
const analysisResult = writable(null);
const summaryInput = writable([]);
const summaryResults = writable([]);
const aclOutputs = writable([]);
const selectedSummaryMode = writable("tight");
const selectedAclVendor = writable("cisco-acl");
const vizRoot = writable(null);
const forecastSettings = writable({
  currentUsed: 100,
  totalCapacity: 254,
  reservedIps: 10,
  growthRatePercent: 5,
  growthMode: "percent",
  devicesPerMonth: 10,
  thresholds: [70, 80, 90]
});
const forecastResult = writable(null);
const currentProject = writable(null);
const projectList = writable([]);
const showProjectModal = writable(false);
const showSaveModal = writable(false);
const copyFeedback = writable("");
export {
  activeTab as a,
  showProjectModal as b,
  currentProject as c,
  copyFeedback as d,
  subnetInput as e,
  subnetError as f,
  advancedOpen as g,
  advancedFields as h,
  subnetResult as i,
  vlsmRows as j,
  vlsmError as k,
  vlsmPlan as l,
  configText as m,
  parsedNetworks as n,
  analysisResult as o,
  projectList as p,
  summaryInput as q,
  summaryResults as r,
  showSaveModal as s,
  selectedSummaryMode as t,
  selectedAclVendor as u,
  vlsmParentBlock as v,
  aclOutputs as w,
  vizRoot as x,
  forecastSettings as y,
  forecastResult as z
};
