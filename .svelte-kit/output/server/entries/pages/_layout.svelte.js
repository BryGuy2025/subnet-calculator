import "clsx";
import { e as ensure_array_like, a as attr_class, s as stringify, b as store_get, c as escape_html, u as unsubscribe_stores, d as attr } from "../../chunks/index2.js";
import { a as activeTab, c as currentProject, s as showSaveModal, b as showProjectModal, p as projectList, d as copyFeedback } from "../../chunks/index3.js";
function Navbar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    const tabs = [
      { id: "dashboard", label: "Dashboard" },
      { id: "planner", label: "Subnet Planner" },
      { id: "summarize", label: "Summarization Tool" },
      { id: "forecast", label: "Growth Forecast" }
    ];
    $$renderer2.push(`<nav class="bg-[var(--color-navy)] text-white shadow-lg sticky top-0 z-40"><div class="max-w-[1600px] mx-auto px-4"><div class="flex items-center h-14 gap-1"><div class="flex items-center gap-2 mr-6 shrink-0"><svg viewBox="0 0 24 24" class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg> <span class="font-bold text-sm whitespace-nowrap">Ultimate Subnet Calculator</span></div> <div class="flex items-center gap-1 overflow-x-auto"><!--[-->`);
    const each_array = ensure_array_like(tabs);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let tab = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${stringify(store_get($$store_subs ??= {}, "$activeTab", activeTab) === tab.id ? "bg-blue-600 text-white" : "text-gray-300 hover:text-white hover:bg-white/10")}`)}>${escape_html(tab.label)}</button>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="flex-1"></div> <div class="flex items-center gap-2 shrink-0"><button class="btn btn-sm text-white bg-white/10 hover:bg-white/20">Load</button> <button class="btn btn-sm bg-blue-500 text-white hover:bg-blue-600">Save Project</button> <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"></circle><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path></svg></div></div></div></div></nav>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function SaveProjectModal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let projectName = store_get($$store_subs ??= {}, "$currentProject", currentProject)?.name || "My Network Plan";
    let snapshotLabel = "";
    if (store_get($$store_subs ??= {}, "$showSaveModal", showSaveModal)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div class="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4"><h2 class="text-lg font-bold mb-4">Save Project</h2> <div class="space-y-3"><div><label class="text-sm text-gray-600 block mb-1">Project Name</label> <input class="input"${attr("value", projectName)}/></div> <div><label class="text-sm text-gray-600 block mb-1">Snapshot Label (optional)</label> <input class="input" placeholder="e.g., 'Initial plan' or 'After VLAN changes'"${attr("value", snapshotLabel)}/></div></div> <div class="flex gap-2 mt-6"><button class="btn btn-primary flex-1">Save to Browser</button> <button class="btn btn-secondary flex-1">Export JSON</button></div> <button class="btn btn-secondary w-full mt-2">Cancel</button></div></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]-->`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function LoadProjectModal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    function formatDate(timestamp) {
      return new Date(timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }
    if (store_get($$store_subs ??= {}, "$showProjectModal", showProjectModal)) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div class="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg mx-4 max-h-[80vh] flex flex-col"><div class="flex justify-between items-center mb-4"><h2 class="text-lg font-bold">Load Project</h2> <button class="btn btn-secondary btn-sm">Import JSON</button> <input type="file" accept=".json" class="hidden"/></div> `);
      {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="flex-1 overflow-y-auto">`);
      if (store_get($$store_subs ??= {}, "$projectList", projectList).length === 0) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div class="text-center text-gray-400 py-12"><p class="mb-2">No saved projects yet</p> <p class="text-xs">Save your current work or import a project file</p></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push(`<div class="space-y-2"><!--[-->`);
        const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$projectList", projectList));
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let project = each_array[$$index];
          $$renderer2.push(`<div class="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors"><div class="flex justify-between items-start"><div class="flex-1 cursor-pointer"><div class="font-medium text-sm">${escape_html(project.name)}</div> <div class="text-xs text-gray-500 mt-1">Updated: ${escape_html(formatDate(project.updatedAt))}
											· ${escape_html(project.snapshots.length)} snapshots</div> <div class="flex gap-2 mt-1">`);
          if (project.currentData.parentBlocks.length > 0) {
            $$renderer2.push("<!--[-->");
            $$renderer2.push(`<span class="tag tag-blue">${escape_html(project.currentData.parentBlocks.length)} blocks</span>`);
          } else {
            $$renderer2.push("<!--[!-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (project.currentData.vlsmPlans.length > 0) {
            $$renderer2.push("<!--[-->");
            $$renderer2.push(`<span class="tag tag-green">VLSM</span>`);
          } else {
            $$renderer2.push("<!--[!-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (project.currentData.parsedNetworks.length > 0) {
            $$renderer2.push("<!--[-->");
            $$renderer2.push(`<span class="tag tag-gray">${escape_html(project.currentData.parsedNetworks.length)} networks</span>`);
          } else {
            $$renderer2.push("<!--[!-->");
          }
          $$renderer2.push(`<!--]--></div></div> <button class="text-red-400 hover:text-red-600 p-1"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button></div></div>`);
        }
        $$renderer2.push(`<!--]--></div>`);
      }
      $$renderer2.push(`<!--]--></div> <button class="btn btn-secondary w-full mt-4">Close</button></div></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]-->`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function CopyFeedback($$renderer) {
  var $$store_subs;
  if (store_get($$store_subs ??= {}, "$copyFeedback", copyFeedback)) {
    $$renderer.push("<!--[-->");
    $$renderer.push(`<div class="copy-feedback">${escape_html(store_get($$store_subs ??= {}, "$copyFeedback", copyFeedback))}</div>`);
  } else {
    $$renderer.push("<!--[!-->");
  }
  $$renderer.push(`<!--]-->`);
  if ($$store_subs) unsubscribe_stores($$store_subs);
}
function _layout($$renderer, $$props) {
  let { children } = $$props;
  $$renderer.push(`<div class="min-h-screen flex flex-col">`);
  Navbar($$renderer);
  $$renderer.push(`<!----> <main class="flex-1">`);
  children($$renderer);
  $$renderer.push(`<!----></main></div> `);
  SaveProjectModal($$renderer);
  $$renderer.push(`<!----> `);
  LoadProjectModal($$renderer);
  $$renderer.push(`<!----> `);
  CopyFeedback($$renderer);
  $$renderer.push(`<!---->`);
}
export {
  _layout as default
};
