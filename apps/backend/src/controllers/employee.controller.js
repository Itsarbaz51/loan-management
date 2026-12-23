import * as employeeService from '../services/employee.service.js';

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (req, res, next) => {
  try {
    const employee = await employeeService.createEmployee(
      req.body,
      req.user._id,
    );

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET EMPLOYEES
// ==========================================

export const getEmployees = async (req, res, next) => {
  try {
    const employees = await employeeService.getEmployees();

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EDIT EMPLOYEE
// ==========================================

export const editEmployee = async (req, res, next) => {
  try {
    const employee = await employeeService.editEmployee(
      req.params.id,
      req.body,
    );

    res.status(200).json({
      success: true,

      message:
        req.body.isActive === undefined
          ? 'Employee updated successfully'
          : req.body.isActive
            ? 'Employee activated successfully'
            : 'Employee deactivated successfully',

      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET ALL AVAILABLE PERMISSIONS
// ==========================================

export const getAvailablePermissions = async (req, res, next) => {
  try {
    const permissions = await employeeService.getAvailablePermissions();

    res.status(200).json({
      success: true,
      count: permissions.length,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET EMPLOYEE ASSIGNED PERMISSIONS
// ==========================================

export const getAssignedPermissions = async (req, res, next) => {
  try {
    const permissions = await employeeService.getAssignedPermissions(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE EMPLOYEE PERMISSIONS
// ==========================================

export const updateEmployeePermissions = async (req, res, next) => {
  try {
    const employee = await employeeService.updateEmployeePermissions(
      req.params.id,
      req.body.permissions,
    );

    res.status(200).json({
      success: true,
      message: 'Employee permissions updated successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// RESET EMPLOYEE PERMISSIONS
// ==========================================

export const resetEmployeePermissions = async (req, res, next) => {
  try {
    const employee = await employeeService.resetEmployeePermissions(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: 'Default role permissions restored successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
