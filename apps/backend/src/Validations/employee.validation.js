import { z } from 'zod';

import { ROLES, getAllPermissions } from '../config/roles.js';

const employeeRoles = [
  ROLES.LOAN_MANAGER,
  ROLES.LOAN_OFFICER,
  ROLES.VERIFICATION_OFFICER,
  ROLES.CREDIT_MANAGER,
  ROLES.APPROVING_AUTHORITY,
  ROLES.DISBURSEMENT_OFFICER,
  ROLES.ACCOUNTS_OFFICER,
];

// ==========================================
// CREATE EMPLOYEE VALIDATION
// ==========================================

export const createEmployeeSchema = z.object({
  body: z.object({
    name: z.string().trim().min(3).max(100),

    email: z
      .string()
      .email()
      .transform((value) => value.toLowerCase()),

    phone: z.string().optional(),

    password: z.string().min(2).max(100),

    role: z.enum(employeeRoles),
  }),
});

// ==========================================
// EDIT EMPLOYEE VALIDATION
// ==========================================

export const editEmployeeSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(3).max(100).optional(),

      email: z
        .string()
        .email()
        .transform((value) => value.toLowerCase())
        .optional(),

      phone: z.string().optional(),

      password: z.string().min(2).max(100).optional().or(z.literal('')),

      role: z.enum(employeeRoles).optional(),

      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    }),
});

// ==========================================
// UPDATE PERMISSIONS VALIDATION
// ==========================================

export const updateEmployeePermissionsSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-fA-F0-9]{24}$/, {
      message: 'Invalid employee ID',
    }),
  }),

  body: z
    .object({
      permissions: z
        .array(
          z
            .string()
            .refine((permission) => getAllPermissions().includes(permission), {
              message: 'Invalid permission',
            }),
        )
        .max(getAllPermissions().length),
    })
    .strict(),
});
