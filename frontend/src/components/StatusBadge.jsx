/**
 * StatusBadge – colored pill for status values
 *
 * Supported statuses:
 *   completed | confirmed | in_progress | pending | unassigned
 *   active | inactive | blocked | on_leave
 *   open | resolved
 *   high | medium | low
 */
const CONFIG = {
  completed:   { label: "Completed",   cls: "badge-green"  },
  confirmed:   { label: "Confirmed",   cls: "badge-blue"   },
  in_progress: { label: "In Progress", cls: "badge-blue"   },
  pending:     { label: "Pending",     cls: "badge-warn"   },
  unassigned:  { label: "Unassigned",  cls: "badge-red"    },
  active:      { label: "Active",      cls: "badge-green"  },
  inactive:    { label: "Inactive",    cls: "badge-warn"   },
  blocked:     { label: "Blocked",     cls: "badge-red"    },
  on_leave:    { label: "On Leave",    cls: "badge-warn"   },
  open:        { label: "Open",        cls: "badge-warn"   },
  resolved:    { label: "Resolved",    cls: "badge-green"  },
  high:        { label: "High",        cls: "badge-red"    },
  medium:      { label: "Medium",      cls: "badge-warn"   },
  low:         { label: "Low",         cls: "badge-blue"   },
};

export default function StatusBadge({ status }) {
  const cfg = CONFIG[status] || { label: status, cls: "badge-blue" };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}
