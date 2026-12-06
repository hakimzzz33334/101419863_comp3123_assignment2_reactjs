
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserRound,
  Upload,
  BriefcaseBusiness,
  Camera,
  Save,
  X
} from 'lucide-react';

import { pictureUrl } from '../services/employeeService';

const defaultValues = {
  first_name: '',
  last_name: '',
  email: '',
  department: '',
  position: '',
  salary: '',
  date_of_joining: ''
};

export default function EmployeeEditor({
  employee,
  onSave,
  busy = false,
  serverError = ''
}) {
  const [values, setValues] = useState({
    ...defaultValues,
    ...employee,
    date_of_joining:
      employee?.date_of_joining?.slice(0, 10) || ''
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    if (!image) return;

    const url = URL.createObjectURL(image);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues(previous => ({
      ...previous,
      [name]: value
    }));

    setErrors(previous => ({
      ...previous,
      [name]: ''
    }));
  }

  function selectImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = '';
    setImageError('');

    const supported = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!supported.includes(file.type)) {
      setImageError('Please choose a JPEG, PNG or WebP image.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError('The selected image exceeds the 2 MB limit.');
      return;
    }

    setImage(file);
  }

  function validate() {
    const issues = {};

    const requiredFields = {
      first_name: 'First name',
      last_name: 'Last name',
      department: 'Department',
      position: 'Position'
    };

    Object.entries(requiredFields).forEach(([key, label]) => {
      if (values[key].trim().length < 2) {
        issues[key] = `${label} must contain at least 2 characters.`;
      }
    });

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      values.email.trim()
    )) {
      issues.email = 'Enter a valid email address.';
    }

    if (
      !values.salary ||
      !Number.isFinite(Number(values.salary)) ||
      Number(values.salary) <= 0
    ) {
      issues.salary = 'Salary must be greater than zero.';
    }

    if (!values.date_of_joining) {
      issues.date_of_joining = 'Choose a joining date.';
    }

    setErrors(issues);

    return Object.keys(issues).length === 0;
  }

  async function submit(event) {
    event.preventDefault();

    if (busy || !validate() || imageError) return;

    const details = {
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      email: values.email.trim().toLowerCase(),
      department: values.department.trim(),
      position: values.position.trim(),
      salary: Number(values.salary),
      date_of_joining: values.date_of_joining
    };

    await onSave(details, image);
  }

  function renderInput(name, label, options = {}) {
    return (
      <div className="col-md-6">
        <label htmlFor={name} className="form-label">
          {label}
        </label>

        <input
          id={name}
          name={name}
          className={`form-control ${
            errors[name] ? 'is-invalid' : ''
          }`}
          value={values[name]}
          onChange={handleChange}
          disabled={busy}
          required
          {...options}
        />

        {errors[name] && (
          <div className="invalid-feedback">
            {errors[name]}
          </div>
        )}
      </div>
    );
  }

  const currentPicture =
    preview || pictureUrl(employee?.profile_picture);

  return (
    <form onSubmit={submit} noValidate>

      {serverError && (
        <div className="alert alert-danger" role="alert">
          {serverError}
        </div>
      )}

      <div className="row g-4">

        {/* Profile picture panel */}
        <div className="col-lg-4">
          <section className="editor-panel text-center">

            <div className="editor-avatar">
              {currentPicture ? (
                <img
                  src={currentPicture}
                  alt="Employee profile preview"
                />
              ) : (
                <Camera size={42} />
              )}
            </div>

            <h4 className="mt-4">Profile photo</h4>

            <p className="text-secondary small">
              Upload a recognizable picture for this employee.
            </p>

            <label className="btn btn-outline-success w-100">
              <Upload size={17} className="me-2" />
              Choose image

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={selectImage}
                disabled={busy}
                aria-label="Choose profile picture"
                hidden
              />
            </label>

            <p className="small text-secondary mt-3">
              JPG, PNG or WebP. Maximum 2 MB.
            </p>

            {image && (
              <div>
                <p className="small text-success text-break">
                  {image.name}
                </p>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  disabled={busy}
                  onClick={() => {
                    setImage(null);
                    setPreview('');
                    setImageError('');
                  }}
                >
                  <X size={15} />
                  Remove selection
                </button>
              </div>
            )}

            {imageError && (
              <div className="alert alert-danger small mt-3">
                {imageError}

                <button
                  type="button"
                  className="btn-close ms-2"
                  aria-label="Dismiss image error"
                  onClick={() => setImageError('')}
                />
              </div>
            )}

          </section>
        </div>

        {/* Employee information */}
        <div className="col-lg-8">

          <section className="editor-panel mb-4">

            <div className="editor-section-heading">
              <UserRound size={23} />

              <div>
                <h4>Personal details</h4>
                <p>Employee identity and contact information.</p>
              </div>
            </div>

            <div className="row g-3 mt-2">
              {renderInput('first_name', 'First name', {
                maxLength: 50
              })}

              {renderInput('last_name', 'Last name', {
                maxLength: 50
              })}

              {renderInput('email', 'Email address', {
                type: 'email',
                placeholder: 'employee@example.com'
              })}
            </div>

          </section>

          <section className="editor-panel">

            <div className="editor-section-heading">
              <BriefcaseBusiness size={23} />

              <div>
                <h4>Employment information</h4>
                <p>Role, department and compensation details.</p>
              </div>
            </div>

            <div className="row g-3 mt-2">

              {renderInput('department', 'Department', {
                placeholder: 'e.g. Operations',
                maxLength: 100
              })}

              {renderInput('position', 'Position', {
                placeholder: 'e.g. Project Manager',
                maxLength: 100
              })}

              {renderInput('salary', 'Salary (CAD)', {
                type: 'number',
                min: '0.01',
                step: '0.01'
              })}

              {renderInput('date_of_joining', 'Joining date', {
                type: 'date'
              })}

            </div>

          </section>

          <div className="d-flex justify-content-end gap-3 mt-4">

            <Link
              to="/employees"
              className="btn btn-outline-secondary"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="btn btn-brand"
              disabled={busy}
            >
              <Save size={18} />

              {busy
                ? 'Saving...'
                : employee
                  ? 'Save changes'
                  : 'Add employee'}
            </button>

          </div>
        </div>
      </div>
    </form>
  );
}
