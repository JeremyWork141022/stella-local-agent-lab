const DEFAULT_TOOL_CATALOG = [
  { name: "read", category: "filesystem" },
  { name: "write", category: "filesystem" },
  { name: "edit", category: "filesystem" },
  { name: "exec", category: "runtime" },
  { name: "process", category: "runtime" },
  { name: "memory_search", category: "memory" },
  { name: "memory_get", category: "memory" },
];

export function getDefaultToolCatalog() {
  return [...DEFAULT_TOOL_CATALOG];
}

export function resolveAvailableTools(params = {}) {
  const {
    requestedTools,
    denyTools = [],
    allowAllTools = true,
    catalog = DEFAULT_TOOL_CATALOG,
  } = params;

  const deny = new Set((denyTools || []).map((x) => String(x).trim()).filter(Boolean));
  let selected = allowAllTools
    ? catalog
    : catalog.filter((t) => Array.isArray(requestedTools) && requestedTools.includes(t.name));

  selected = selected.filter((t) => !deny.has(t.name));

  return {
    availableTools: selected,
    policy: {
      allowAllTools,
      denyTools: [...deny],
    },
  };
}
