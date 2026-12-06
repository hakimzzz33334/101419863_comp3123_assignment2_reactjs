const {
  storeImage,
  discardImage
} = require('../middleware/imageUpload');
const Employee = require('../models/Employee');

const getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      user: req.user._id
    }).sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};


const createEmployee = async (req, res, next) => {
  let imagePath = '';

  try {
    imagePath = await storeImage(req.file);

    const employee = await Employee.create({
      ...req.body,
      user: req.user._id,
      profile_picture: imagePath
    });

    return res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee
    });
  } catch (error) {
    await discardImage(imagePath);
    next(error);
  }
};


const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};


const updateEmployee = async (req, res, next) => {
  let newImage = '';

  try {
    const filter = {
      _id: req.params.eid,
      user: req.user._id
    };

    const existing = await Employee.findOne(filter);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    const changes = { ...req.body };

    if (req.file) {
      newImage = await storeImage(req.file);
      changes.profile_picture = newImage;
    }

    const previous = await Employee.findOneAndUpdate(
      filter,
      { $set: changes },
      {
        new: false,
        runValidators: true
      }
    );

    if (!previous) {
      await discardImage(newImage);

      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    if (newImage) {
      await discardImage(previous.profile_picture);
    }

    const employee = {
      ...previous.toObject(),
      ...changes
    };

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: employee
    });
  } catch (error) {
    await discardImage(newImage);
    next(error);
  }
};



const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndDelete({
      _id: req.query.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    await discardImage(employee.profile_picture);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};



const searchEmployees = async (req, res, next) => {
  try {
    const criteria = {
      user: req.user._id
    };

    const fields = ['department', 'position'];

    for (const field of fields) {
      const value = req.query[field];

      if (value) {
        const escaped = value.trim().replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        );

        criteria[field] = new RegExp(escaped, 'i');
      }
    }

    const results = await Employee.find(criteria)
      .sort({ last_name: 1, first_name: 1 });

    return res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  searchEmployees
};
