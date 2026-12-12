import * as employeeService from '../services/employee.service.js';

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
