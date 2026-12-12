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

    // Loan Products
    'loanProducts:create',
    'loanProducts:read',
    'loanProducts:update',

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
    'applications:read',

    // Loan Products
    'loanProducts:read',

    'reports:read',
  ],

  [ROLES.LOAN_OFFICER]: [
    'dashboard:read',
    'customers:create',
    'customers:read',
    'customers:update',
    'documents:upload',
    'groups:create',
    'groups:read',
    'applications:create',
    'applications:read',

    // Loan Products
    'loanProducts:read',
  ],

  [ROLES.VERIFICATION_OFFICER]: [
    'dashboard:read',
    'customers:read',
    'applications:read',
    'documents:read',
    'verification:perform',
  ],

  [ROLES.CREDIT_MANAGER]: [
    'dashboard:read',
    'customers:read',
    'applications:read',
    'verification:read',
    'credit:authorize',
    'loans:approve:limited',
  ],

  [ROLES.APPROVING_AUTHORITY]: [
    'dashboard:read',
    'applications:read',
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

export const getRolePermissions = (role) => {
  return ROLE_PERMISSIONS[role] || [];
};
