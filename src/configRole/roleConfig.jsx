export const ROLE_GROUPS = {
  RAISER: {
    roles: ["JC", "DSLO", "DR"],
    defaultPath: "/raiser/dashboard",
    menus: [
      {
        path: "/raiser/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/raiser/raise-ticket",
        label: "Raise Ticket",
        icon: "fa-ticket",
      },
      {
        path: "/raiser/tickets-history",
        label: "Tickets History",
        icon: "fa-clock-rotate-left",
      },
    ],
  },
  SEGREGATOR: {
    roles: ["WEBLAND", "BHUNAKSHA"],
    defaultPath: "/segregator/dashboard",
    menus: [
      {
        path: "/segregator/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/segregator/ticket-segregation",
        label: "Ticket Segregation",
        icon: "fa-clone",
      },
      {
        path: "/segregator/pending-tickets",
        label: "Pending Tickets",
        icon: "fa-ticket",
      },
      {
        path: "/segregator/resolved-tickets",
        label: "Resolved Tickets",
        icon: "fa-circle-check",
      },
    ],
  },
  NON_TECH_RESOLVER: {
    roles: ["PDCMRO", "DIG"],
    defaultPath: "/resolver/dashboard",
    menus: [
      {
        path: "/resolver/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/resolver/pending-tickets",
        label: "Pending Tickets",
        icon: "fa-hand-holding-hand",
      },
      {
        path: "/resolver/resolved-tickets",
        label: "Resolved Tickets",
        icon: "fa-circle-check",
      },
    ],
  },
};

export const getRoleGroupConfig = (roleId = "") => {
  const normalized = roleId.trim().toUpperCase();
  return (
    Object.values(ROLE_GROUPS).find((group) =>
      group.roles.includes(normalized),
    ) || null
  );
};
