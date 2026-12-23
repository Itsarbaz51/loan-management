export const ROLES = {
  ADMIN: 'ADMIN',
  LOAN_MANAGER: 'LOAN_MANAGER',
  LOAN_OFFICER: 'LOAN_OFFICER',
  VERIFICATION_OFFICER: 'VERIFICATION_OFFICER',
  CREDIT_MANAGER: 'CREDIT_MANAGER',
  APPROVING_AUTHORITY: 'APPROVING_AUTHORITY',
  DISBURSEMENT_OFFICER: 'DISBURSEMENT_OFFICER',
  ACCOUNTS_OFFICER: 'ACCOUNTS_OFFICER',
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    'dashboard:read',

    // Employee Management
    'users:create',
    'users:read',
    'users:update',

    // Customer Management
    'customers:create',
    'customers:read',
    'customers:update',

    // Loan Products
    'loanProducts:create',
    'loanProducts:read',
    'loanProducts:update',

    // Loan Applications
    'loanApplications:create',
    'loanApplications:read',
    'loanApplications:update',
    'loanApplications:review',
    'loanApplications:approve',
    'loanApplications:reject',
    'loanApplications:cancel',

    'roles:manage',
    'settings:manage',
    'products:manage',
    'approval-limits:manage',
    'accounting:configure',
    'reports:read',

    // Vehicle Management
    'vehicles:read',
    'vehicles:sync',

    'roles:manage',
    'settings:manage',
    'products:manage',
    'approval-limits:manage',
    'accounting:configure',
    'reports:read',
  ],

  [ROLES.LOAN_MANAGER]: [
    'dashboard:read',
    'leads:read',
    'leads:assign',
    'customers:read',

    // Loan Applications
    'loanApplications:read',
    'loanApplications:review',

    // Loan Products
    'loanProducts:read',

    'reports:read',
  ],

  [ROLES.LOAN_OFFICER]: [
    'dashboard:read',

    // Customers
    'customers:create',
    'customers:read',
    'customers:update',

    'documents:upload',
    'groups:create',
    'groups:read',

    // Loan Applications
    'loanApplications:create',
    'loanApplications:read',
    'loanApplications:update',
    'loanApplications:cancel',

    // Loan Products
    'loanProducts:read',
  ],

  [ROLES.VERIFICATION_OFFICER]: [
    'dashboard:read',
    'customers:read',

    // Loan Applications
    'loanApplications:read',
    'loanApplications:review',

    'documents:read',
    'verification:perform',
  ],

  [ROLES.CREDIT_MANAGER]: [
    'dashboard:read',
    'customers:read',

    // Loan Applications
    'loanApplications:read',
    'loanApplications:review',
    'loanApplications:approve',
    'loanApplications:reject',

    'verification:read',
    'credit:authorize',
    'loans:approve:limited',
  ],

  [ROLES.APPROVING_AUTHORITY]: [
    'dashboard:read',

    // Loan Applications
    'loanApplications:read',
    'loanApplications:approve',
    'loanApplications:reject',

    'loans:approve',
    'reports:read',
  ],

  [ROLES.DISBURSEMENT_OFFICER]: [
    'dashboard:read',
    'loans:read',
    'loans:disburse',
    'disbursements:read',
  ],

  [ROLES.ACCOUNTS_OFFICER]: [
    'dashboard:read',
    'repayments:read',
    'accounting:reconcile',
    'reports:read',
  ],
};

// export const getRolePermissions = (role) => {
//   return ROLE_PERMISSIONS[role] || [];
// };



export const getRolePermissions = (role) => {
  return [...new Set(ROLE_PERMISSIONS[role] || [])];
};



export const getAllPermissions = () => {
  return [...new Set(Object.values(ROLE_PERMISSIONS).flat())].sort();
};


export const isValidPermission = (permission) => {
  return getAllPermissions().includes(permission);
};



export const getEmployeePermissions = (employee) => {
  if (!employee) return [];

  if (employee.isActive === false) return [];


  if (employee.role === ROLES.ADMIN) {
    return getRolePermissions(ROLES.ADMIN);
  }


  if (Array.isArray(employee.permissions)) {
    return [...new Set(employee.permissions)].filter(isValidPermission);
  }


  return getRolePermissions(employee.role);
};
