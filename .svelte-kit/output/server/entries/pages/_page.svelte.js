import { d as attr, b as store_get, c as escape_html, a as attr_class, s as stringify, e as ensure_array_like, u as unsubscribe_stores, aa as derived, ab as attr_style, ac as head } from "../../chunks/index2.js";
import { e as subnetInput, f as subnetError, g as advancedOpen, h as advancedFields, i as subnetResult, v as vlsmParentBlock, j as vlsmRows, k as vlsmError, l as vlsmPlan, m as configText, n as parsedNetworks, o as analysisResult, q as summaryInput, r as summaryResults, t as selectedSummaryMode, u as selectedAclVendor, w as aclOutputs, x as vizRoot, y as forecastSettings, z as forecastResult, a as activeTab } from "../../chunks/index3.js";
import "clsx";
function SubnetCalculator($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    const resultRows = [
      { label: "Network Address", key: "networkAddress" },
      { label: "Broadcast Address", key: "broadcastAddress" },
      { label: "First Host", key: "firstHost" },
      { label: "Last Host", key: "lastHost" },
      { label: "Usable Hosts", key: "usableHosts", format: "number" },
      { label: "Subnet Mask", key: "subnetMask" },
      { label: "Wildcard Mask", key: "wildcardMask" },
      { label: "CIDR", key: "cidr" },
      { label: "Binary IP", key: "binaryIp", mono: true },
      { label: "Binary Mask", key: "binaryMask", mono: true },
      { label: "Hex IP", key: "hexIp", mono: true },
      { label: "Hex Mask", key: "hexMask", mono: true },
      { label: "IP Class", key: "ipClass" },
      { label: "Private", key: "isPrivate", format: "bool" }
    ];
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"></rect><line x1="4" y1="10" x2="20" y2="10"></line><line x1="10" y1="4" x2="10" y2="20"></line></svg> Subnet Calculator</div> <div class="flex gap-2 mb-3"><input type="text" class="input flex-1 mono" placeholder="192.168.10.0/24 or 192.168.10.0 255.255.255.0"${attr("value", store_get($$store_subs ??= {}, "$subnetInput", subnetInput))}/> <button class="btn btn-primary shrink-0">Calculate</button></div> `);
    if (store_get($$store_subs ??= {}, "$subnetError", subnetError)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<p class="error-text mb-2">${escape_html(store_get($$store_subs ??= {}, "$subnetError", subnetError))}</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> <div class="mb-3"><button class="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"><svg viewBox="0 0 24 24"${attr_class(`w-3 h-3 transition-transform ${stringify(store_get($$store_subs ??= {}, "$advancedOpen", advancedOpen) ? "rotate-90" : "")}`)} fill="none" stroke="currentColor" stroke-width="2"><polyline points="9,6 15,12 9,18"></polyline></svg> Advanced Input</button> `);
    if (store_get($$store_subs ??= {}, "$advancedOpen", advancedOpen)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="grid grid-cols-2 gap-2 mt-2"><input class="input text-xs" placeholder="Gateway (e.g., 192.168.10.1)"${attr("value", store_get($$store_subs ??= {}, "$advancedFields", advancedFields).gateway)}/> <input class="input text-xs" placeholder="Reserved range"${attr("value", store_get($$store_subs ??= {}, "$advancedFields", advancedFields).reservedRange)}/> <input class="input text-xs" placeholder="DHCP scope"${attr("value", store_get($$store_subs ??= {}, "$advancedFields", advancedFields).dhcpScope)}/> <input class="input text-xs" placeholder="Notes"${attr("value", store_get($$store_subs ??= {}, "$advancedFields", advancedFields).notes)}/></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (store_get($$store_subs ??= {}, "$subnetResult", subnetResult)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="flex-1 overflow-y-auto"><div class="grid grid-cols-2 gap-x-6 gap-y-1 text-sm"><!--[-->`);
      const each_array = ensure_array_like(resultRows);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let row = each_array[$$index];
        $$renderer2.push(`<div class="flex justify-between py-1 border-b border-gray-100"><span class="text-gray-500 text-xs font-medium">${escape_html(row.label)}</span> <span${attr_class(`font-medium ${stringify(row.mono ? "mono text-xs" : "")}`, void 0, { "text-green-600": row.key === "usableHosts" })}>`);
        if (row.format === "number") {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult)[row.key].toLocaleString())}`);
        } else if (row.format === "bool") {
          $$renderer2.push("<!--[1-->");
          $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult)[row.key] ? "Yes (RFC1918)" : "No (Public)")}`);
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult)[row.key])}`);
        }
        $$renderer2.push(`<!--]--></span></div>`);
      }
      $$renderer2.push(`<!--]--></div> `);
      if (store_get($$store_subs ??= {}, "$subnetResult", subnetResult).gateway || store_get($$store_subs ??= {}, "$subnetResult", subnetResult).notes) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="mt-3 p-2 bg-blue-50 rounded text-xs">`);
        if (store_get($$store_subs ??= {}, "$subnetResult", subnetResult).gateway) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div><strong>Gateway:</strong> ${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult).gateway)}</div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (store_get($$store_subs ??= {}, "$subnetResult", subnetResult).dhcpScope) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div><strong>DHCP:</strong> ${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult).dhcpScope)}</div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (store_get($$store_subs ??= {}, "$subnetResult", subnetResult).notes) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div><strong>Notes:</strong> ${escape_html(store_get($$store_subs ??= {}, "$subnetResult", subnetResult).notes)}</div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <button class="btn btn-secondary btn-sm mt-3 w-full"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy Results</button></div>`);
    } else if (!store_get($$store_subs ??= {}, "$subnetError", subnetError)) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="flex-1 flex items-center justify-center text-gray-400 text-sm">Enter a subnet to see results</div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function prefixForHosts(hosts) {
  if (hosts <= 0) return 32;
  if (hosts === 1) return 32;
  if (hosts === 2) return 31;
  const needed = hosts + 2;
  const bits = Math.ceil(Math.log2(needed));
  return 32 - bits;
}
function VlsmPlanner($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg> Quick VLSM Planner</div> <div class="mb-3"><label class="text-xs text-gray-500 font-medium block mb-1">Parent Block (leave empty for auto)</label> <input class="input mono text-sm" placeholder="e.g., 10.0.0.0/16"${attr("value", store_get($$store_subs ??= {}, "$vlsmParentBlock", vlsmParentBlock))}/></div> <div class="flex-1 overflow-y-auto space-y-2 mb-3"><!--[-->`);
    const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmRows", vlsmRows));
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let row = each_array[i];
      $$renderer2.push(`<div class="flex items-center gap-2"><input class="input text-xs w-28" placeholder="Label"${attr("value", row.label)}/> <span class="text-xs text-gray-500 whitespace-nowrap">Need:</span> <input class="input text-xs w-20 mono" type="number" placeholder="hosts" min="1"${attr("value", row.hosts)}/> <span class="text-xs text-gray-400">hosts</span> `);
      if (store_get($$store_subs ??= {}, "$vlsmRows", vlsmRows).length > 1) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<button class="text-red-400 hover:text-red-600 p-1" title="Remove"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="flex gap-2 mb-3"><button class="btn btn-secondary btn-sm flex-1">+ Add Row</button> <button class="btn btn-primary btn-sm flex-1">Generate Plan</button></div> `);
    if (store_get($$store_subs ??= {}, "$vlsmError", vlsmError)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<p class="error-text">${escape_html(store_get($$store_subs ??= {}, "$vlsmError", vlsmError))}</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="overflow-y-auto text-xs"><div class="text-gray-500 mb-1">Parent: <span class="mono font-medium text-gray-700">${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).parentBlock)}</span> · ${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses)}/${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses)} allocated</div> <div class="table-wrapper"><table><thead><tr><th>Label</th><th>Network</th><th>Usable</th></tr></thead><tbody><!--[-->`);
      const each_array_1 = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocations);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let alloc = each_array_1[$$index_1];
        $$renderer2.push(`<tr><td class="font-medium">${escape_html(alloc.label)}</td><td class="mono">${escape_html(alloc.networkAddress)}/${escape_html(alloc.prefix)}</td><td>${escape_html(alloc.usableHosts)}</td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div> `);
      if (store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges.length > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="mt-2 text-gray-500"><strong>Free:</strong> <!--[-->`);
        const each_array_2 = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges.slice(0, 3));
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let lr = each_array_2[$$index_2];
          $$renderer2.push(`<span class="mono tag tag-green ml-1">${escape_html(lr.cidr)}</span>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges.length > 3) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<span class="text-gray-400">+${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges.length - 3)} more</span>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <button class="btn btn-secondary btn-sm mt-2 w-full">Export CSV</button></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function ConfigParser($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg> Paste Config &amp; Analyze</div> <textarea class="input flex-1 min-h-[100px] resize-none mono text-xs mb-3" placeholder="Paste router/firewall config here...">`);
    const $$body = escape_html(store_get($$store_subs ??= {}, "$configText", configText));
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea> <div class="flex gap-2 mb-3"><button class="btn btn-primary btn-sm flex-1">Parse Config</button> <button class="btn btn-primary btn-sm flex-1">Analyze Networks</button> <button class="btn btn-secondary btn-sm">Load Example</button></div> `);
    if (store_get($$store_subs ??= {}, "$parsedNetworks", parsedNetworks).length > 0) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="overflow-y-auto text-xs"><div class="text-gray-500 mb-2 font-medium">${escape_html(store_get($$store_subs ??= {}, "$parsedNetworks", parsedNetworks).length)} networks found</div> <div class="table-wrapper"><table><thead><tr><th>CIDR</th><th>Type</th><th>Tags</th></tr></thead><tbody><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$parsedNetworks", parsedNetworks));
      for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
        let net = each_array[$$index_1];
        $$renderer2.push(`<tr><td class="mono font-medium">${escape_html(net.cidr)}</td><td><span${attr_class(`tag ${stringify(net.addressType === "RFC1918" ? "tag-blue" : net.addressType === "CGNAT" ? "tag-yellow" : "tag-green")}`)}>${escape_html(net.addressType)}</span></td><td><!--[-->`);
        const each_array_1 = ensure_array_like(net.tags);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let tag = each_array_1[$$index];
          $$renderer2.push(`<span class="tag tag-gray mr-1">${escape_html(tag)}</span>`);
        }
        $$renderer2.push(`<!--]--></td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div> `);
      if (store_get($$store_subs ??= {}, "$analysisResult", analysisResult)) {
        $$renderer2.push("<!--[-->");
        if (store_get($$store_subs ??= {}, "$analysisResult", analysisResult).overlaps.length > 0) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div class="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs"><strong class="text-red-700">Overlaps Detected:</strong> <!--[-->`);
          const each_array_2 = ensure_array_like(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).overlaps);
          for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
            let [a, b] = each_array_2[$$index_2];
            $$renderer2.push(`<div class="mono text-red-600 mt-1">${escape_html(a.cidr)} <span class="text-red-400">overlaps</span> ${escape_html(b.cidr)}</div>`);
          }
          $$renderer2.push(`<!--]--></div>`);
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push(`<div class="mt-3 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">No overlapping networks detected.</div>`);
        }
        $$renderer2.push(`<!--]--> <div class="mt-2 flex gap-3 text-xs text-gray-500"><span>Private: <strong>${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.private)}</strong></span> <span>Public: <strong>${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.public)}</strong></span> <span>Hosts: <strong>${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.hosts)}</strong></span> <span>Subnets: <strong>${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.subnets)}</strong></span></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else if (store_get($$store_subs ??= {}, "$configText", configText)) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="text-center text-gray-400 text-xs py-4">Click "Parse Config" to extract networks</div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="text-center text-gray-400 text-xs py-4">Paste a router or firewall config to extract network information</div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function SummaryAcl($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let currentSummary = derived(() => store_get($$store_subs ??= {}, "$summaryResults", summaryResults).find((r) => r.mode === store_get($$store_subs ??= {}, "$selectedSummaryMode", selectedSummaryMode)));
    let currentAcl = derived(() => store_get($$store_subs ??= {}, "$aclOutputs", aclOutputs).find((a) => a.vendor === store_get($$store_subs ??= {}, "$selectedAclVendor", selectedAclVendor)));
    const aclTabs = [
      { id: "cisco-acl", label: "Cisco ACL" },
      { id: "cisco-prefix", label: "Cisco Prefix-list" },
      { id: "junos", label: "JunOS" },
      { id: "paloalto", label: "Palo Alto" }
    ];
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg> Summary &amp; ACL Generator</div> `);
    if (store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length === 0) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="flex-1 flex flex-col items-center justify-center text-gray-400 text-sm gap-2"><p>Parse a config or enter subnets to summarize</p> <button class="btn btn-secondary btn-sm">Load Example Subnets</button></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="mb-2 text-xs text-gray-500">${escape_html(store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length)} subnets loaded <button class="text-blue-600 hover:text-blue-800 ml-2">Summarize</button> <button class="text-blue-600 hover:text-blue-800 ml-2">Load Example</button></div> `);
      if (store_get($$store_subs ??= {}, "$summaryResults", summaryResults).length > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="flex gap-1 mb-3"><!--[-->`);
        const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$summaryResults", summaryResults));
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let result = each_array[$$index];
          $$renderer2.push(`<button${attr_class(`btn btn-sm flex-1 ${stringify(store_get($$store_subs ??= {}, "$selectedSummaryMode", selectedSummaryMode) === result.mode ? "btn-primary" : "btn-secondary")}`)}>${escape_html(result.label.split("(")[0].trim())}</button>`);
        }
        $$renderer2.push(`<!--]--></div> `);
        if (currentSummary()) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div class="mb-3 text-xs"><div class="font-medium text-gray-700 mb-1">Suggested Summary (${escape_html(currentSummary().cidrs.length)} CIDRs):</div> <div class="flex flex-wrap gap-1 mb-2"><!--[-->`);
          const each_array_1 = ensure_array_like(currentSummary().cidrs);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let cidr = each_array_1[$$index_1];
            $$renderer2.push(`<span class="tag tag-blue mono">${escape_html(cidr)}</span>`);
          }
          $$renderer2.push(`<!--]--></div> `);
          if (currentSummary().wastePercentage > 0) {
            $$renderer2.push("<!--[-->");
            $$renderer2.push(`<div class="text-gray-500">Extra coverage: <span class="text-yellow-600">${escape_html(currentSummary().wastePercentage.toFixed(1))}%</span> (${escape_html(currentSummary().totalSummaryAddresses - currentSummary().totalOriginalAddresses)} addresses)</div>`);
          } else {
            $$renderer2.push("<!--[!-->");
          }
          $$renderer2.push(`<!--]--></div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--> <div class="flex gap-1 mb-2 overflow-x-auto"><!--[-->`);
        const each_array_2 = ensure_array_like(aclTabs);
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let tab = each_array_2[$$index_2];
          $$renderer2.push(`<button${attr_class(`btn btn-sm whitespace-nowrap ${stringify(store_get($$store_subs ??= {}, "$selectedAclVendor", selectedAclVendor) === tab.id ? "bg-gray-700 text-white" : "btn-secondary")}`)}>${escape_html(tab.label)}</button>`);
        }
        $$renderer2.push(`<!--]--></div> `);
        if (currentAcl()) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div class="flex-1 overflow-y-auto"><pre class="bg-gray-900 text-green-400 p-3 rounded text-xs mono overflow-x-auto whitespace-pre">${escape_html(currentAcl().content)}</pre> <div class="flex gap-2 mt-2"><button class="btn btn-secondary btn-sm flex-1">Copy</button> <button class="btn btn-secondary btn-sm flex-1">Download .txt</button></div></div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push(`<div class="flex-1 flex items-center justify-center"><button class="btn btn-primary">Generate Summary</button></div>`);
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function SubnetVisualization($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let rootCidr = "192.168.1.0/24";
    function getHostCount(cidr) {
      const prefix = parseInt(cidr.split("/")[1]);
      if (prefix === 32) return 1;
      if (prefix === 31) return 2;
      return Math.pow(2, 32 - prefix) - 2;
    }
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="3"></circle><line x1="12" y1="8" x2="12" y2="13"></line><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="18" r="3"></circle><line x1="12" y1="13" x2="6" y2="15"></line><line x1="12" y1="13" x2="18" y2="15"></line></svg> Subnet Visualization</div> `);
    if (!store_get($$store_subs ??= {}, "$vizRoot", vizRoot)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="flex gap-2 mb-3"><input class="input mono text-sm flex-1" placeholder="192.168.1.0/24"${attr("value", rootCidr)}/> <button class="btn btn-primary btn-sm">Create Tree</button></div> `);
      {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="flex-1 flex items-center justify-center text-gray-400 text-sm">Enter a parent network to start visualizing</div>`);
    } else {
      let nodeView = function($$renderer3, node, depth) {
        $$renderer3.push(`<div${attr_class(`ml-${stringify(Math.min(depth * 3, 12))}`)}${attr_style(`margin-left: ${stringify(depth * 16)}px`)}><div class="flex items-center gap-1.5 py-1 group">`);
        if (node.children.length > 0) {
          $$renderer3.push("<!--[-->");
          $$renderer3.push(`<span class="text-gray-400 text-xs">▼</span>`);
        } else {
          $$renderer3.push("<!--[!-->");
          $$renderer3.push(`<span class="text-gray-300 text-xs">▶</span>`);
        }
        $$renderer3.push(`<!--]--> <span${attr_class(`mono text-xs font-medium ${stringify(node.reserved ? "text-yellow-600" : "text-gray-800")}`)}>${escape_html(node.cidr)}</span> `);
        if (node.label) {
          $$renderer3.push("<!--[-->");
          $$renderer3.push(`<span class="tag tag-blue text-xs">${escape_html(node.label)}</span>`);
        } else {
          $$renderer3.push("<!--[!-->");
        }
        $$renderer3.push(`<!--]--> <span class="text-xs text-gray-400">${escape_html(getHostCount(node.cidr))} hosts</span> `);
        if (node.reserved) {
          $$renderer3.push("<!--[-->");
          $$renderer3.push(`<span class="tag tag-yellow">Reserved</span>`);
        } else {
          $$renderer3.push("<!--[!-->");
        }
        $$renderer3.push(`<!--]--> <div class="hidden group-hover:flex items-center gap-1 ml-auto">`);
        if (node.children.length === 0) {
          $$renderer3.push("<!--[-->");
          $$renderer3.push(`<button class="btn btn-sm btn-secondary py-0 text-xs">Split</button> <button${attr_class(`btn btn-sm py-0 text-xs ${stringify(node.reserved ? "bg-yellow-100" : "btn-secondary")}`)}>${escape_html(node.reserved ? "Unreserve" : "Reserve")}</button>`);
        } else {
          $$renderer3.push("<!--[!-->");
          $$renderer3.push(`<button class="btn btn-sm btn-secondary py-0 text-xs">Join</button>`);
        }
        $$renderer3.push(`<!--]--> <input class="input text-xs w-24 py-0" placeholder="Name"${attr("value", node.label)}/></div></div> <!--[-->`);
        const each_array = ensure_array_like(node.children);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let child = each_array[$$index];
          nodeView($$renderer3, child, depth + 1);
        }
        $$renderer3.push(`<!--]--></div>`);
      };
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="flex justify-between items-center mb-3"><span class="text-xs text-gray-500">Root: <span class="mono font-medium">${escape_html(store_get($$store_subs ??= {}, "$vizRoot", vizRoot).cidr)}</span></span> <button class="btn btn-secondary btn-sm">Reset</button></div> <div class="flex-1 overflow-y-auto">`);
      nodeView($$renderer2, store_get($$store_subs ??= {}, "$vizRoot", vizRoot), 0);
      $$renderer2.push(`<!----></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function GrowthForecast($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    function runForecast() {
      const s = store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings);
      const points = [];
      const now = /* @__PURE__ */ new Date();
      let used = s.currentUsed;
      for (let month = 0; month <= 36; month++) {
        const date = new Date(now);
        date.setMonth(date.getMonth() + month);
        const dateStr = date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
        const utilization = s.totalCapacity > 0 ? used / s.totalCapacity * 100 : 0;
        points.push({
          month,
          date: dateStr,
          used: Math.round(used),
          capacity: s.totalCapacity,
          utilization
        });
        if (s.growthMode === "percent") {
          used *= 1 + s.growthRatePercent / 100;
        } else {
          used += s.devicesPerMonth;
        }
      }
      const thresholdDates = s.thresholds.map((threshold) => {
        const point = points.find((p) => p.utilization >= threshold);
        return {
          threshold,
          date: point?.date || "Beyond 3 years",
          month: point?.month ?? -1
        };
      });
      const exhaustionPoint = points.find((p) => p.used >= s.totalCapacity);
      const suggestions = [];
      const currentUtil = s.totalCapacity > 0 ? s.currentUsed / s.totalCapacity * 100 : 0;
      if (currentUtil > 80) {
        suggestions.push("Expand to a larger subnet (e.g., from /24 to /23)");
        suggestions.push("Split subnet and redistribute hosts");
      } else if (currentUtil > 60) {
        suggestions.push("Plan for growth: consider expanding subnet size");
        suggestions.push("Add a secondary DHCP scope");
      }
      if (exhaustionPoint && exhaustionPoint.month < 12) {
        suggestions.push("URGENT: Exhaustion within 12 months - immediate action needed");
      }
      forecastResult.set({
        points,
        thresholdDates,
        exhaustionDate: exhaustionPoint?.date || null,
        exhaustionMonth: exhaustionPoint?.month ?? null,
        suggestions
      });
    }
    const chartW = 500;
    const chartH = 200;
    const pad = { top: 20, right: 20, bottom: 30, left: 45 };
    const innerW = chartW - pad.left - pad.right;
    const innerH = chartH - pad.top - pad.bottom;
    function getChartPath(points) {
      if (points.length === 0) return "";
      const maxMonth = points[points.length - 1].month || 1;
      return points.map((p, i) => {
        const x = pad.left + p.month / maxMonth * innerW;
        const y = pad.top + innerH - Math.min(p.utilization, 100) / 100 * innerH;
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");
    }
    function getAreaPath(points) {
      if (points.length === 0) return "";
      const maxMonth = points[points.length - 1].month || 1;
      const linePath = points.map((p, i) => {
        const x = pad.left + p.month / maxMonth * innerW;
        const y = pad.top + innerH - Math.min(p.utilization, 100) / 100 * innerH;
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      }).join(" ");
      const lastX = pad.left + innerW;
      const firstX = pad.left;
      const bottomY = pad.top + innerH;
      return `${linePath} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
    }
    $$renderer2.push(`<div class="panel h-full flex flex-col"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg> Growth Forecast</div> `);
    if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult)) {
      $$renderer2.push("<!--[-->");
      const nearThreshold = store_get($$store_subs ??= {}, "$forecastResult", forecastResult).thresholdDates.find((t) => t.month >= 0 && t.month <= 6);
      if (nearThreshold) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="bg-red-50 border border-red-200 rounded p-2 mb-3 text-xs text-red-700 flex items-center gap-2"><svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> <span><strong>${escape_html(nearThreshold.threshold)}% utilization projected by ${escape_html(nearThreshold.date)}</strong></span></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> <div class="grid grid-cols-2 gap-2 mb-3 text-xs"><div><label class="text-gray-500 block mb-0.5">Used IPs</label> <input type="number" class="input text-xs"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).currentUsed)}/></div> <div><label class="text-gray-500 block mb-0.5">Total Capacity</label> <input type="number" class="input text-xs"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity)}/></div> <div><label class="text-gray-500 block mb-0.5">Growth Mode</label> `);
    $$renderer2.select(
      {
        class: "input text-xs",
        value: store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthMode,
        onchange: runForecast
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "percent" }, ($$renderer4) => {
          $$renderer4.push(`% per month`);
        });
        $$renderer3.option({ value: "devices" }, ($$renderer4) => {
          $$renderer4.push(`Devices/month`);
        });
      }
    );
    $$renderer2.push(`</div> <div><label class="text-gray-500 block mb-0.5">${escape_html(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthMode === "percent" ? "Growth %/mo" : "Devices/mo")}</label> `);
    if (store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthMode === "percent") {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<input type="number" class="input text-xs" step="0.5"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthRatePercent)}/>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<input type="number" class="input text-xs"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).devicesPerMonth)}/>`);
    }
    $$renderer2.push(`<!--]--></div></div> `);
    if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="flex-1 min-h-0"><svg${attr("viewBox", `0 0 ${stringify(chartW)} ${stringify(chartH)}`)} class="w-full h-full max-h-[220px]" preserveAspectRatio="xMidYMid meet"><!--[-->`);
      const each_array = ensure_array_like([0, 25, 50, 75, 100]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let pct = each_array[$$index];
        const y = pad.top + innerH - pct / 100 * innerH;
        $$renderer2.push(`<line${attr("x1", pad.left)}${attr("y1", y)}${attr("x2", pad.left + innerW)}${attr("y2", y)} stroke="#e5e7eb" stroke-width="0.5"></line><text${attr("x", pad.left - 5)}${attr("y", y + 3)} text-anchor="end" fill="#9ca3af" font-size="8">${escape_html(pct)}%</text>`);
      }
      $$renderer2.push(`<!--]--><!--[-->`);
      const each_array_1 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).thresholds);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let threshold = each_array_1[$$index_1];
        const y = pad.top + innerH - threshold / 100 * innerH;
        $$renderer2.push(`<line${attr("x1", pad.left)}${attr("y1", y)}${attr("x2", pad.left + innerW)}${attr("y2", y)}${attr("stroke", threshold >= 90 ? "#ef4444" : threshold >= 80 ? "#f59e0b" : "#3b82f6")} stroke-width="1" stroke-dasharray="4,4"></line>`);
      }
      $$renderer2.push(`<!--]--><path${attr("d", getAreaPath(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points))} fill="url(#gradient)" opacity="0.3"></path><path${attr("d", getChartPath(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points))} fill="none" stroke="#3b82f6" stroke-width="2"></path><defs><linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"></stop><stop offset="100%" stop-color="#3b82f6" stop-opacity="0"></stop></linearGradient></defs><!--[-->`);
      const each_array_2 = ensure_array_like([0, 6, 12, 18, 24, 30, 36]);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let m = each_array_2[$$index_2];
        const x = pad.left + m / 36 * innerW;
        $$renderer2.push(`<text${attr("x", x)}${attr("y", chartH - 5)} text-anchor="middle" fill="#9ca3af" font-size="7">${escape_html(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points[m]?.date || "")}</text>`);
      }
      $$renderer2.push(`<!--]--></svg></div> <div class="mt-2 space-y-1 text-xs"><!--[-->`);
      const each_array_3 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).thresholdDates);
      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
        let td = each_array_3[$$index_3];
        $$renderer2.push(`<div class="flex justify-between"><span class="text-gray-500">${escape_html(td.threshold)}% utilization:</span> <span${attr_class(`font-medium ${stringify(td.month >= 0 && td.month <= 6 ? "text-red-600" : td.month <= 12 ? "text-yellow-600" : "text-gray-700")}`)}>${escape_html(td.date)}</span></div>`);
      }
      $$renderer2.push(`<!--]--> `);
      if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult).exhaustionDate) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="flex justify-between font-bold"><span class="text-red-600">Exhaustion:</span> <span class="text-red-600">${escape_html(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).exhaustionDate)}</span></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult).suggestions.length > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="mt-2 p-2 bg-blue-50 rounded text-xs"><div class="font-medium text-blue-800 mb-1">Suggestions:</div> <!--[-->`);
        const each_array_4 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).suggestions);
        for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
          let suggestion = each_array_4[$$index_4];
          $$renderer2.push(`<div class="text-blue-700">• ${escape_html(suggestion)}</div>`);
        }
        $$renderer2.push(`<!--]--></div> <button class="btn btn-primary btn-sm mt-2 w-full">Plan: Expand Subnets</button>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function Dashboard($$renderer) {
  $$renderer.push(`<div class="max-w-[1600px] mx-auto p-4"><div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><div class="min-h-[400px]">`);
  SubnetCalculator($$renderer);
  $$renderer.push(`<!----></div> <div class="min-h-[400px]">`);
  VlsmPlanner($$renderer);
  $$renderer.push(`<!----></div> <div class="min-h-[400px]">`);
  ConfigParser($$renderer);
  $$renderer.push(`<!----></div> <div class="min-h-[400px]">`);
  SummaryAcl($$renderer);
  $$renderer.push(`<!----></div> <div class="min-h-[380px]">`);
  SubnetVisualization($$renderer);
  $$renderer.push(`<!----></div> <div class="min-h-[380px]">`);
  GrowthForecast($$renderer);
  $$renderer.push(`<!----></div></div></div>`);
}
function PlannerPage($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    $$renderer2.push(`<div class="max-w-[1600px] mx-auto p-4"><div class="grid grid-cols-1 lg:grid-cols-3 gap-4"><div class="panel lg:col-span-1"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg> VLSM Subnet Planner</div> <div class="mb-4"><label class="text-sm text-gray-600 block mb-1 font-medium">Parent Block</label> <div class="flex gap-2"><input class="input mono" placeholder="e.g., 10.0.0.0/16"${attr("value", store_get($$store_subs ??= {}, "$vlsmParentBlock", vlsmParentBlock))}/> <button class="btn btn-secondary btn-sm shrink-0">Suggest</button></div> `);
    {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="mb-4"><label class="text-sm text-gray-600 block mb-2 font-medium">Subnet Requirements</label> <div class="space-y-2"><!--[-->`);
    const each_array_1 = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmRows", vlsmRows));
    for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
      let row = each_array_1[i];
      $$renderer2.push(`<div class="flex items-center gap-2 p-2 bg-gray-50 rounded"><span class="text-xs text-gray-400 w-6">${escape_html(i + 1)}.</span> <input class="input text-sm flex-1" placeholder="Label"${attr("value", row.label)}/> <input class="input text-sm w-24 mono" type="number" placeholder="Hosts" min="1"${attr("value", row.hosts)}/> `);
      if (row.hosts) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<span class="text-xs text-gray-400 whitespace-nowrap">/${escape_html(prefixForHosts(parseInt(row.hosts) || 0))}</span>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (store_get($$store_subs ??= {}, "$vlsmRows", vlsmRows).length > 1) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<button class="text-red-400 hover:text-red-600"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div> <button class="btn btn-secondary btn-sm w-full mt-2">+ Add Subnet</button></div> `);
    if (store_get($$store_subs ??= {}, "$vlsmError", vlsmError)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<p class="error-text mb-3">${escape_html(store_get($$store_subs ??= {}, "$vlsmError", vlsmError))}</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> <button class="btn btn-primary w-full">Generate VLSM Plan</button></div> <div class="lg:col-span-2 space-y-4">`);
    if (store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="panel"><div class="panel-title">Allocation Results <span class="ml-auto text-xs font-normal text-gray-500">Parent: ${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).parentBlock)} ·
							${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses)}/${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses)} allocated ·
							${escape_html(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).remainingAddresses)} remaining</span></div> <div class="mb-4"><div class="w-full bg-gray-200 rounded-full h-3"><div${attr_class(`h-3 rounded-full transition-all ${stringify(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses / store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses > 0.9 ? "bg-red-500" : store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses / store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses > 0.7 ? "bg-yellow-500" : "bg-green-500")}`)}${attr_style(`width: ${stringify(Math.min(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses / store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses * 100, 100))}%`)}></div></div> <div class="text-xs text-gray-500 mt-1 text-right">${escape_html((store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocatedAddresses / store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).totalAddresses * 100).toFixed(1))}% utilized</div></div> <div class="table-wrapper"><table><thead><tr><th>Label</th><th>Network</th><th>First Host</th><th>Last Host</th><th>Broadcast</th><th>Usable</th><th>Needed</th></tr></thead><tbody><!--[-->`);
      const each_array_2 = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).allocations);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let alloc = each_array_2[$$index_2];
        $$renderer2.push(`<tr><td class="font-medium">${escape_html(alloc.label)}</td><td class="mono">${escape_html(alloc.networkAddress)}/${escape_html(alloc.prefix)}</td><td class="mono text-gray-600">${escape_html(alloc.firstHost)}</td><td class="mono text-gray-600">${escape_html(alloc.lastHost)}</td><td class="mono text-gray-600">${escape_html(alloc.broadcastAddress)}</td><td class="text-green-600 font-medium">${escape_html(alloc.usableHosts)}</td><td class="text-gray-500">${escape_html(alloc.hostsNeeded)}</td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div> `);
      if (store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges.length > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="mt-4"><h4 class="text-sm font-medium text-gray-700 mb-2">Remaining Free Space</h4> <div class="flex flex-wrap gap-2"><!--[-->`);
        const each_array_3 = ensure_array_like(store_get($$store_subs ??= {}, "$vlsmPlan", vlsmPlan).leftoverRanges);
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let lr = each_array_3[$$index_3];
          $$renderer2.push(`<span class="tag tag-green mono">${escape_html(lr.cidr)} (${escape_html(lr.size)} addr)</span>`);
        }
        $$renderer2.push(`<!--]--></div></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="flex gap-2 mt-4"><button class="btn btn-secondary btn-sm">Export CSV</button> <button class="btn btn-secondary btn-sm">Copy</button></div></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="panel"><div class="text-center text-gray-400 py-16"><svg viewBox="0 0 24 24" class="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" stroke-width="1"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg> <p>Configure your subnet requirements and generate a plan</p> <p class="text-xs mt-1">Add host counts for each subnet you need</p></div></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    SubnetVisualization($$renderer2);
    $$renderer2.push(`<!----></div></div></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function SummarizePage($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let manualInput = "";
    let currentSummary = derived(() => store_get($$store_subs ??= {}, "$summaryResults", summaryResults).find((r) => r.mode === store_get($$store_subs ??= {}, "$selectedSummaryMode", selectedSummaryMode)));
    let currentAcl = derived(() => store_get($$store_subs ??= {}, "$aclOutputs", aclOutputs).find((a) => a.vendor === store_get($$store_subs ??= {}, "$selectedAclVendor", selectedAclVendor)));
    const aclTabs = [
      { id: "cisco-acl", label: "Cisco ACL" },
      { id: "cisco-prefix", label: "Cisco Prefix-list" },
      { id: "junos", label: "JunOS" },
      { id: "paloalto", label: "Palo Alto" }
    ];
    $$renderer2.push(`<div class="max-w-[1600px] mx-auto p-4"><div class="grid grid-cols-1 lg:grid-cols-3 gap-4"><div class="space-y-4"><div class="panel"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg> Paste Config</div> <textarea class="input min-h-[150px] resize-none mono text-xs mb-2" placeholder="Paste router/firewall config...">`);
    const $$body = escape_html(store_get($$store_subs ??= {}, "$configText", configText));
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea> <div class="flex gap-2"><button class="btn btn-primary btn-sm flex-1">Parse &amp; Analyze</button> <button class="btn btn-secondary btn-sm">Load Example</button></div></div> <div class="panel"><div class="panel-title">Manual Subnet Input</div> <textarea class="input min-h-[80px] resize-none mono text-xs mb-2" placeholder="One CIDR per line: 192.168.1.0/24 10.0.0.0/16">`);
    const $$body_1 = escape_html(manualInput);
    if ($$body_1) {
      $$renderer2.push(`${$$body_1}`);
    }
    $$renderer2.push(`</textarea> <button class="btn btn-secondary btn-sm w-full">Add Subnets</button></div> <div class="panel"><div class="panel-title">Subnets (${escape_html(store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length)}) `);
    if (store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length > 0) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<button class="ml-auto text-xs text-red-500 hover:text-red-700">Clear all</button>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length === 0) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<p class="text-xs text-gray-400 text-center py-4">No subnets loaded yet</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="max-h-[200px] overflow-y-auto space-y-1"><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$summaryInput", summaryInput));
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let cidr = each_array[i];
        $$renderer2.push(`<div class="flex items-center justify-between py-0.5 group"><span class="mono text-xs">${escape_html(cidr)}</span> <button class="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100"><svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button></div>`);
      }
      $$renderer2.push(`<!--]--></div> <button class="btn btn-primary w-full mt-3">Summarize &amp; Generate ACL</button>`);
    }
    $$renderer2.push(`<!--]--></div></div> <div class="lg:col-span-2 space-y-4">`);
    if (store_get($$store_subs ??= {}, "$analysisResult", analysisResult)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="panel"><div class="panel-title">Analysis Results</div> <div class="flex gap-4 text-sm mb-3"><span>Total: <strong>${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.total)}</strong></span> <span>Private: <strong class="text-blue-600">${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.private)}</strong></span> <span>Public: <strong class="text-green-600">${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.public)}</strong></span> `);
      if (store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.cgnat > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<span>CGNAT: <strong class="text-yellow-600">${escape_html(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).summary.cgnat)}</strong></span>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (store_get($$store_subs ??= {}, "$analysisResult", analysisResult).overlaps.length > 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="p-3 bg-red-50 border border-red-200 rounded mb-3"><strong class="text-red-700 text-sm">Overlaps Detected:</strong> <!--[-->`);
        const each_array_1 = ensure_array_like(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).overlaps);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let [a, b] = each_array_1[$$index_1];
          $$renderer2.push(`<div class="mono text-xs text-red-600 mt-1">${escape_html(a.cidr)} ↔ ${escape_html(b.cidr)}</div>`);
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push(`<div class="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 mb-3">No overlapping networks detected.</div>`);
      }
      $$renderer2.push(`<!--]--> <div class="table-wrapper"><table><thead><tr><th>CIDR</th><th>Type</th><th>Tags</th></tr></thead><tbody><!--[-->`);
      const each_array_2 = ensure_array_like(store_get($$store_subs ??= {}, "$analysisResult", analysisResult).networks);
      for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
        let net = each_array_2[$$index_3];
        $$renderer2.push(`<tr><td class="mono">${escape_html(net.cidr)}</td><td><span${attr_class(`tag ${stringify(net.addressType === "RFC1918" ? "tag-blue" : net.addressType === "CGNAT" ? "tag-yellow" : "tag-green")}`)}>${escape_html(net.addressType)}</span></td><td><!--[-->`);
        const each_array_3 = ensure_array_like(net.tags);
        for (let $$index_2 = 0, $$length2 = each_array_3.length; $$index_2 < $$length2; $$index_2++) {
          let tag = each_array_3[$$index_2];
          $$renderer2.push(`<span class="tag tag-gray mr-1">${escape_html(tag)}</span>`);
        }
        $$renderer2.push(`<!--]--></td></tr>`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (store_get($$store_subs ??= {}, "$summaryResults", summaryResults).length > 0) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="panel"><div class="panel-title">Summarization</div> <div class="flex gap-2 mb-4"><!--[-->`);
      const each_array_4 = ensure_array_like(store_get($$store_subs ??= {}, "$summaryResults", summaryResults));
      for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
        let result = each_array_4[$$index_4];
        $$renderer2.push(`<button${attr_class(`btn flex-1 ${stringify(store_get($$store_subs ??= {}, "$selectedSummaryMode", selectedSummaryMode) === result.mode ? "btn-primary" : "btn-secondary")}`)}><div class="text-left"><div class="font-medium">${escape_html(result.label)}</div> <div class="text-xs opacity-75">${escape_html(result.cidrs.length)} CIDRs · ${escape_html(result.wastePercentage.toFixed(1))}% extra</div></div></button>`);
      }
      $$renderer2.push(`<!--]--></div> `);
      if (currentSummary()) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="mb-4"><h4 class="text-sm font-medium mb-2">Summary CIDRs:</h4> <div class="flex flex-wrap gap-2"><!--[-->`);
        const each_array_5 = ensure_array_like(currentSummary().cidrs);
        for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
          let cidr = each_array_5[$$index_5];
          $$renderer2.push(`<span class="tag tag-blue mono text-sm px-3 py-1">${escape_html(cidr)}</span>`);
        }
        $$renderer2.push(`<!--]--></div> `);
        if (currentSummary().extraCoverage.length > 0) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<div class="mt-3 p-2 bg-yellow-50 rounded text-xs"><strong class="text-yellow-700">Extra coverage ranges:</strong> <!--[-->`);
          const each_array_6 = ensure_array_like(currentSummary().extraCoverage);
          for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
            let extra = each_array_6[$$index_6];
            $$renderer2.push(`<div class="mono text-yellow-600">${escape_html(extra.start)} - ${escape_html(extra.end)} (${escape_html(extra.size)} addr)</div>`);
          }
          $$renderer2.push(`<!--]--></div>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="panel-title mt-4">ACL / Policy Output</div> <div class="flex gap-1 mb-3"><!--[-->`);
      const each_array_7 = ensure_array_like(aclTabs);
      for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
        let tab = each_array_7[$$index_7];
        $$renderer2.push(`<button${attr_class(`btn btn-sm ${stringify(store_get($$store_subs ??= {}, "$selectedAclVendor", selectedAclVendor) === tab.id ? "bg-gray-700 text-white" : "btn-secondary")}`)}>${escape_html(tab.label)}</button>`);
      }
      $$renderer2.push(`<!--]--></div> `);
      if (currentAcl()) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<pre class="bg-gray-900 text-green-400 p-4 rounded-lg mono text-sm overflow-x-auto whitespace-pre max-h-[300px] overflow-y-auto">${escape_html(currentAcl().content)}</pre> <div class="flex gap-2 mt-3"><button class="btn btn-secondary flex-1"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy to Clipboard</button> <button class="btn btn-secondary flex-1">Download .txt</button></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else if (store_get($$store_subs ??= {}, "$summaryInput", summaryInput).length > 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="panel text-center text-gray-400 py-12"><p>Click "Summarize &amp; Generate ACL" to see results</p></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div class="panel text-center text-gray-400 py-16"><svg viewBox="0 0 24 24" class="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" stroke-width="1"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg> <p>Paste a config or enter subnets to summarize</p> <button class="btn btn-secondary mt-3">Load Example</button></div>`);
    }
    $$renderer2.push(`<!--]--></div></div></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function ForecastPage($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    function runForecast() {
      const s = store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings);
      const points = [];
      const now = /* @__PURE__ */ new Date();
      let used = s.currentUsed;
      for (let month = 0; month <= 36; month++) {
        const date = new Date(now);
        date.setMonth(date.getMonth() + month);
        const dateStr = date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
        const utilization = s.totalCapacity > 0 ? used / s.totalCapacity * 100 : 0;
        points.push({
          month,
          date: dateStr,
          used: Math.round(used),
          capacity: s.totalCapacity,
          utilization
        });
        if (s.growthMode === "percent") {
          used *= 1 + s.growthRatePercent / 100;
        } else {
          used += s.devicesPerMonth;
        }
      }
      const thresholdDates = s.thresholds.map((threshold) => {
        const point = points.find((p) => p.utilization >= threshold);
        return {
          threshold,
          date: point?.date || "Beyond 3 years",
          month: point?.month ?? -1
        };
      });
      const exhaustionPoint = points.find((p) => p.used >= s.totalCapacity);
      const suggestions = [];
      const currentUtil = s.totalCapacity > 0 ? s.currentUsed / s.totalCapacity * 100 : 0;
      if (currentUtil > 80) {
        suggestions.push("CRITICAL: Expand to a larger subnet immediately");
        suggestions.push("Split subnet and redistribute hosts across VLANs");
        suggestions.push("Implement stricter DHCP lease times to reclaim unused IPs");
      } else if (currentUtil > 60) {
        suggestions.push("Plan for growth: consider expanding subnet size");
        suggestions.push("Add a secondary DHCP scope on a new subnet");
        suggestions.push("Review for stale leases and unused reservations");
      } else {
        suggestions.push("Current utilization is healthy");
        suggestions.push("Consider reserving address blocks for future growth");
      }
      if (exhaustionPoint && exhaustionPoint.month < 12) {
        suggestions.unshift("URGENT: Exhaustion within 12 months - take action now");
      }
      forecastResult.set({
        points,
        thresholdDates,
        exhaustionDate: exhaustionPoint?.date || null,
        exhaustionMonth: exhaustionPoint?.month ?? null,
        suggestions
      });
    }
    const chartW = 800;
    const chartH = 350;
    const pad = { top: 30, right: 40, bottom: 50, left: 60 };
    const innerW = chartW - pad.left - pad.right;
    const innerH = chartH - pad.top - pad.bottom;
    function getX(month) {
      return pad.left + month / 36 * innerW;
    }
    function getY(utilization) {
      return pad.top + innerH - Math.min(utilization, 120) / 120 * innerH;
    }
    function getLinePath(points) {
      return points.map((p, i) => `${i === 0 ? "M" : "L"}${getX(p.month)},${getY(p.utilization)}`).join(" ");
    }
    function getAreaPath(points) {
      const line = getLinePath(points);
      return `${line} L${getX(36)},${getY(0)} L${getX(0)},${getY(0)} Z`;
    }
    let utilPct = derived(() => store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity > 0 ? store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).currentUsed / store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity * 100 : 0);
    $$renderer2.push(`<div class="max-w-[1600px] mx-auto p-4"><div class="grid grid-cols-1 lg:grid-cols-4 gap-4"><div class="panel"><div class="panel-title"><svg viewBox="0 0 24 24" class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg> Forecast Settings</div> <div class="space-y-4"><div><label class="text-sm text-gray-600 block mb-1">Current Used IPs</label> <input type="number" class="input"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).currentUsed)}/></div> <div><label class="text-sm text-gray-600 block mb-1">Total Capacity</label> <input type="number" class="input"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity)}/> <p class="text-xs text-gray-400 mt-1">For /24 = 254, /23 = 510, /22 = 1022</p></div> <div><label class="text-sm text-gray-600 block mb-1">Reserved IPs</label> <input type="number" class="input"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).reservedIps)}/></div> <hr class="border-gray-200"/> <div><label class="text-sm text-gray-600 block mb-1">Growth Mode</label> `);
    $$renderer2.select(
      {
        class: "input",
        value: store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthMode,
        onchange: runForecast
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "percent" }, ($$renderer4) => {
          $$renderer4.push(`Percentage per month`);
        });
        $$renderer3.option({ value: "devices" }, ($$renderer4) => {
          $$renderer4.push(`Fixed devices per month`);
        });
      }
    );
    $$renderer2.push(`</div> `);
    if (store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthMode === "percent") {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div><label class="text-sm text-gray-600 block mb-1">Growth Rate (%/month)</label> <input type="number" class="input" step="0.5" min="0"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).growthRatePercent)}/></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<div><label class="text-sm text-gray-600 block mb-1">New Devices/Month</label> <input type="number" class="input" min="0"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).devicesPerMonth)}/></div>`);
    }
    $$renderer2.push(`<!--]--> <hr class="border-gray-200"/> <div><label class="text-sm text-gray-600 block mb-1">Alert Thresholds (%)</label> <div class="flex gap-2"><!--[-->`);
    const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).thresholds);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      each_array[i];
      $$renderer2.push(`<input type="number" class="input text-center" min="1" max="100"${attr("value", store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).thresholds[i])}/>`);
    }
    $$renderer2.push(`<!--]--></div></div> <button class="btn btn-primary w-full">Update Forecast</button></div></div> <div class="lg:col-span-3 space-y-4">`);
    if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult)) {
      $$renderer2.push("<!--[-->");
      const urgent = store_get($$store_subs ??= {}, "$forecastResult", forecastResult).thresholdDates.find((t) => t.month >= 0 && t.month <= 12);
      if (urgent) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-center gap-3"><svg viewBox="0 0 24 24" class="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> <div><div class="font-bold text-red-800">Capacity Warning</div> <div class="text-sm text-red-700">Projected ${escape_html(urgent.threshold)}% utilization by ${escape_html(urgent.date)}</div></div> <button class="btn btn-sm bg-red-600 text-white ml-auto">Plan: Expand Subnets</button></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="panel"><div class="panel-title">Utilization Over Time (36 months)</div> <svg${attr("viewBox", `0 0 ${stringify(chartW)} ${stringify(chartH)}`)} class="w-full" preserveAspectRatio="xMidYMid meet"><rect${attr("x", pad.left)}${attr("y", pad.top)}${attr("width", innerW)}${attr("height", innerH)} fill="#fafbfc" rx="4"></rect><!--[-->`);
      const each_array_1 = ensure_array_like([0, 20, 40, 60, 80, 100]);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let pct = each_array_1[$$index_1];
        const y = getY(pct);
        $$renderer2.push(`<line${attr("x1", pad.left)}${attr("y1", y)}${attr("x2", pad.left + innerW)}${attr("y2", y)} stroke="#e5e7eb" stroke-width="0.5"></line><text${attr("x", pad.left - 8)}${attr("y", y + 4)} text-anchor="end" fill="#9ca3af" font-size="10">${escape_html(pct)}%</text>`);
      }
      $$renderer2.push(`<!--]--><!--[-->`);
      const each_array_2 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).thresholds);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let threshold = each_array_2[$$index_2];
        const y = getY(threshold);
        const color = threshold >= 90 ? "#ef4444" : threshold >= 80 ? "#f59e0b" : "#3b82f6";
        $$renderer2.push(`<line${attr("x1", pad.left)}${attr("y1", y)}${attr("x2", pad.left + innerW)}${attr("y2", y)}${attr("stroke", color)} stroke-width="1.5" stroke-dasharray="6,4"></line><text${attr("x", pad.left + innerW + 5)}${attr("y", y + 4)}${attr("fill", color)} font-size="9" font-weight="600">${escape_html(threshold)}%</text>`);
      }
      $$renderer2.push(`<!--]--><defs><linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6" stop-opacity="0.3"></stop><stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02"></stop></linearGradient></defs><path${attr("d", getAreaPath(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points))} fill="url(#chartGrad)"></path><path${attr("d", getLinePath(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points))} fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path><!--[-->`);
      const each_array_3 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points.filter((_, i) => i % 3 === 0));
      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
        let point = each_array_3[$$index_3];
        $$renderer2.push(`<circle${attr("cx", getX(point.month))}${attr("cy", getY(point.utilization))} r="3.5" fill="white" stroke="#3b82f6" stroke-width="2"></circle>`);
      }
      $$renderer2.push(`<!--]--><!--[-->`);
      const each_array_4 = ensure_array_like([0, 6, 12, 18, 24, 30, 36]);
      for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
        let m = each_array_4[$$index_4];
        $$renderer2.push(`<text${attr("x", getX(m))}${attr("y", chartH - 15)} text-anchor="middle" fill="#9ca3af" font-size="10">${escape_html(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).points[m]?.date || "")}</text>`);
      }
      $$renderer2.push(`<!--]--><text${attr("x", chartW / 2)}${attr("y", chartH - 2)} text-anchor="middle" fill="#6b7280" font-size="11">Month</text><text${attr("x", 12)}${attr("y", chartH / 2)} text-anchor="middle" fill="#6b7280" font-size="11"${attr("transform", `rotate(-90 12 ${stringify(chartH / 2)})`)}>Utilization %</text></svg></div> <div class="grid grid-cols-1 md:grid-cols-3 gap-4"><div class="panel"><div class="panel-title text-sm">Threshold Projections</div> <div class="space-y-2"><!--[-->`);
      const each_array_5 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).thresholdDates);
      for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
        let td = each_array_5[$$index_5];
        const color = td.month >= 0 && td.month <= 6 ? "text-red-600" : td.month >= 0 && td.month <= 12 ? "text-yellow-600" : "text-gray-700";
        $$renderer2.push(`<div class="flex justify-between items-center py-1 border-b border-gray-100"><span class="text-sm text-gray-600">${escape_html(td.threshold)}%</span> <span${attr_class(`text-sm font-semibold ${stringify(color)}`)}>${escape_html(td.date)}</span></div>`);
      }
      $$renderer2.push(`<!--]--> `);
      if (store_get($$store_subs ??= {}, "$forecastResult", forecastResult).exhaustionDate) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="flex justify-between items-center py-1 bg-red-50 px-2 rounded -mx-2"><span class="text-sm font-bold text-red-700">100% (Full)</span> <span class="text-sm font-bold text-red-700">${escape_html(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).exhaustionDate)}</span></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--></div></div> <div class="panel"><div class="panel-title text-sm">Current Status</div> <div${attr_class(`text-3xl font-bold text-center mb-2 ${stringify(utilPct() > 80 ? "text-red-600" : utilPct() > 60 ? "text-yellow-600" : "text-green-600")}`)}>${escape_html(utilPct().toFixed(1))}%</div> <div class="w-full bg-gray-200 rounded-full h-4 mb-3"><div${attr_class(`h-4 rounded-full transition-all ${stringify(utilPct() > 80 ? "bg-red-500" : utilPct() > 60 ? "bg-yellow-500" : "bg-green-500")}`)}${attr_style(`width: ${stringify(Math.min(utilPct(), 100))}%`)}></div></div> <div class="text-xs text-gray-500 space-y-1"><div class="flex justify-between"><span>Used:</span><strong>${escape_html(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).currentUsed)}</strong></div> <div class="flex justify-between"><span>Reserved:</span><strong>${escape_html(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).reservedIps)}</strong></div> <div class="flex justify-between"><span>Available:</span><strong>${escape_html(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity - store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).currentUsed - store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).reservedIps)}</strong></div> <div class="flex justify-between"><span>Capacity:</span><strong>${escape_html(store_get($$store_subs ??= {}, "$forecastSettings", forecastSettings).totalCapacity)}</strong></div></div></div> <div class="panel"><div class="panel-title text-sm">Recommendations</div> <div class="space-y-2"><!--[-->`);
      const each_array_6 = ensure_array_like(store_get($$store_subs ??= {}, "$forecastResult", forecastResult).suggestions);
      for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
        let suggestion = each_array_6[$$index_6];
        $$renderer2.push(`<div class="flex items-start gap-2 text-sm"><span class="text-blue-500 mt-0.5 shrink-0">`);
        if (suggestion.includes("URGENT") || suggestion.includes("CRITICAL")) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<svg viewBox="0 0 24 24" class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`);
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push(`<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`);
        }
        $$renderer2.push(`<!--]--></span> <span${attr_class("", void 0, {
          "text-red-700": suggestion.includes("URGENT"),
          "font-bold": suggestion.includes("URGENT")
        })}>${escape_html(suggestion)}</span></div>`);
      }
      $$renderer2.push(`<!--]--></div> <button class="btn btn-primary w-full mt-4">Plan: Expand Subnets</button></div></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div></div></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function _page($$renderer) {
  var $$store_subs;
  head("1uha8ag", $$renderer, ($$renderer2) => {
    $$renderer2.title(($$renderer3) => {
      $$renderer3.push(`<title>Ultimate Subnet Calculator</title>`);
    });
    $$renderer2.push(`<meta name="description" content="The best subnet calculator on the internet. Fast, powerful, and practical for real network operations."/>`);
  });
  if (store_get($$store_subs ??= {}, "$activeTab", activeTab) === "dashboard") {
    $$renderer.push("<!--[-->");
    Dashboard($$renderer);
  } else if (store_get($$store_subs ??= {}, "$activeTab", activeTab) === "planner") {
    $$renderer.push("<!--[1-->");
    PlannerPage($$renderer);
  } else if (store_get($$store_subs ??= {}, "$activeTab", activeTab) === "summarize") {
    $$renderer.push("<!--[2-->");
    SummarizePage($$renderer);
  } else if (store_get($$store_subs ??= {}, "$activeTab", activeTab) === "forecast") {
    $$renderer.push("<!--[3-->");
    ForecastPage($$renderer);
  } else {
    $$renderer.push("<!--[!-->");
  }
  $$renderer.push(`<!--]-->`);
  if ($$store_subs) unsubscribe_stores($$store_subs);
}
export {
  _page as default
};
