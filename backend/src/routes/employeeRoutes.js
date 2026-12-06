const { receiveImage } = require('../middleware/imageUpload');
const express = require('express');
const protect = require('../middleware/authMiddleware');

const {
  getEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  searchEmployees
} = require('../controllers/employeeController');

const {
  validateEmployee,
  validateEmployeeId,
  validateDeleteId,
  handleEmployeeValidation,
  validateSearch
} = require('../validators/employeeValidator');

const router = express.Router();

router.use(protect);

router.get(
  '/employees/search',
  validateSearch,
  handleEmployeeValidation,
  searchEmployees
);

router.route('/employees')
  .get(getEmployees)
.post(
  receiveImage,
  validateEmployee,
  handleEmployeeValidation,
  createEmployee
)
  .delete(
    validateDeleteId,
    handleEmployeeValidation,
    deleteEmployee
  );

router.route('/employees/:eid')
  .get(
    validateEmployeeId,
    handleEmployeeValidation,
    getEmployeeById
  )
.put(
  validateEmployeeId,
  receiveImage,
  validateEmployee,
  handleEmployeeValidation,
  updateEmployee
);

module.exports = router;
