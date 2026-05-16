export const ROLES = {
  SSDI_SUPER_ADMIN: "SSDI_SUPER_ADMIN",
  REPO_ADMIN: "REPO_ADMIN",
  REPO_STAFF: "REPO_STAFF",
  REPO_VIEWER: "REPO_VIEWER",
};

export const isSsdiAdmin = (role) => role === ROLES.SSDI_SUPER_ADMIN;

export const isRepoAdmin = (role) => role === ROLES.REPO_ADMIN;

export const isRepoAgent = (role) =>
  role === ROLES.REPO_STAFF || role === ROLES.REPO_VIEWER;

export const isRepoUser = (role) =>
  [ROLES.REPO_ADMIN, ROLES.REPO_STAFF, ROLES.REPO_VIEWER].includes(role);