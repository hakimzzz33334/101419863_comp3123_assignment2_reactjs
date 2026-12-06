
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  UsersRound,
  Building2,
  BriefcaseBusiness,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  ArrowUpRight
} from 'lucide-react';

import { useSession } from '../auth/SessionProvider';

import {
  fetchEmployees,
  findEmployees,
  removeEmployee,
  pictureUrl,
  formatSalary,
  errorMessage
} from '../services/employeeService';

export default function Directory() {
  const { user } = useSession();
  const location = useLocation();

  const [records, setRecords] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [filters, setFilters] = useState(['', '']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    location.state?.message || ''
  );
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestId = useRef(0);

  async function load(dept = '', role = '') {
    const current = ++requestId.current;

    setLoading(true);
    setError('');

    try {
      const results = dept || role
        ? await findEmployees(dept, role)
        : await fetchEmployees();

      if (current !== requestId.current) return;

      setRecords(results);

      if (!dept && !role) {
        setAllRecords(results);
      }
    } catch (err) {
      if (current === requestId.current) {
        setError(errorMessage(err));
      }
    } finally {
      if (current === requestId.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    load();

    return () => {
      requestId.current++;
    };
  }, []);

  function search(event) {
    event.preventDefault();

    const dept = department.trim();
    const role = position.trim();

    setFilters([dept, role]);
    load(dept, role);
  }

  function reset() {
    setDepartment('');
    setPosition('');
    setFilters(['', '']);
    load();
  }

  async function confirmDelete() {
    if (!target) return;

    setDeleting(true);
    setError('');

    try {
      await removeEmployee(target._id);

      setAllRecords(previous =>
        previous.filter(item => item._id !== target._id)
      );

      setTarget(null);
      setNotice('Employee removed successfully.');

      await load(...filters);
    } catch (err) {
      setError(errorMessage(err));
      setTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const departmentCount = new Set(
    allRecords.map(item =>
      item.department.trim().toLowerCase()
    )
  ).size;

  const positionCount = new Set(
    allRecords.map(item =>
      item.position.trim().toLowerCase()
    )
  ).size;

  const statistics = [
    {
      title: 'Total employees',
      value: allRecords.length,
      icon: UsersRound
    },
    {
      title: 'Departments',
      value: departmentCount,
      icon: Building2
    },
    {
      title: 'Unique positions',
      value: positionCount,
      icon: BriefcaseBusiness
    }
  ];

  return (
    <div className="directory-page">

      <section className="welcome-banner">
        <div>
          <span className="banner-label">
            PEOPLE & CULTURE
          </span>

          <h1>
            Hello, {user?.username || 'there'}.
          </h1>

          <p>
            Your team, organized and always within reach.
          </p>
        </div>

        <Link
          to="/employees/add"
          className="btn btn-light banner-button"
        >
          <Plus size={19} />
          Add employee
          <ArrowUpRight size={17} />
        </Link>
      </section>

      <section className="row g-3 my-3">
        {statistics.map(({ title, value, icon: Icon }) => (
          <div className="col-md-4" key={title}>
            <div className="stat-tile">
              <div className="stat-symbol">
                <Icon size={23} />
              </div>

              <div>
                <span className="text-secondary small">
                  {title}
                </span>
                <h2>{value}</h2>
              </div>
            </div>
          </div>
        ))}
      </section>

      {notice && (
        <div className="alert alert-success d-flex justify-content-between">
          {notice}
          <button
            className="btn-close"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <section className="directory-panel">

        <div className="directory-heading">
          <div>
            <span className="section-label">YOUR TEAM</span>
            <h2>Employee directory</h2>
            <p className="text-secondary mb-0">
              Find and manage employee information.
            </p>
          </div>

          <span className="record-count">
            {records.length} records
          </span>
        </div>

        <form className="directory-filters" onSubmit={search}>

          <div>
            <label htmlFor="department" className="form-label">
              Department
            </label>

            <input
              id="department"
              className="form-control"
              placeholder="Search department"
              value={department}
              maxLength={100}
              onChange={event =>
                setDepartment(event.target.value)
              }
            />
          </div>

          <div>
            <label htmlFor="position" className="form-label">
              Position
            </label>

            <input
              id="position"
              className="form-control"
              placeholder="Search position"
              value={position}
              maxLength={100}
              onChange={event =>
                setPosition(event.target.value)
              }
            />
          </div>

          <button
            className="btn btn-brand"
            disabled={loading}
            type="submit"
          >
            <Search size={17} />
            Search
          </button>

          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={reset}
            disabled={loading}
          >
            <X size={17} />
            Reset
          </button>

        </form>

        {loading ? (
          <div className="empty-directory">
            <div className="spinner-border text-success" />
            <p className="mt-3">Loading employees...</p>
          </div>
        ) : error && records.length === 0 ? (
          <div className="empty-directory">
            <h4>Unable to load records</h4>
            <button
              className="btn btn-brand"
              onClick={() => load(...filters)}
            >
              Try again
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="empty-directory">
            <UsersRound size={52} />

            <h4 className="mt-3">
              {filters.some(Boolean)
                ? 'No matching employees'
                : 'No employees yet'}
            </h4>

            <p className="text-secondary">
              {filters.some(Boolean)
                ? 'Try a different search.'
                : 'Add an employee to start building your team.'}
            </p>

            <Link
              to="/employees/add"
              className="btn btn-brand"
            >
              <Plus size={18} />
              Add employee
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table employee-table align-middle">

              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {records.map(employee => (
                  <tr key={employee._id}>

                    <td>
                      <div className="employee-identity">
                        <div className="employee-avatar">
                          {employee.profile_picture ? (
                            <img
                              src={pictureUrl(
                                employee.profile_picture
                              )}
                              alt={`${employee.first_name} ${employee.last_name}`}
                              onError={event => {
                                event.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : null}

                          <span>
                            {employee.first_name?.charAt(0)}
                            {employee.last_name?.charAt(0)}
                          </span>
                        </div>

                        <div>
                          <strong>
                            {employee.first_name}{' '}
                            {employee.last_name}
                          </strong>

                          <small className="d-block text-secondary">
                            {employee.email}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="department-tag">
                        {employee.department}
                      </span>
                    </td>

                    <td>{employee.position}</td>

                    <td>{formatSalary(employee.salary)}</td>

                    <td>
                      <div className="table-actions">

                        <Link
                          to={`/employees/${employee._id}`}
                          className="action-button"
                          title="View employee"
                          aria-label="View employee"
                        >
                          <Eye size={18} />
                        </Link>

                        <Link
                          to={`/employees/${employee._id}/edit`}
                          className="action-button"
                          title="Edit employee"
                          aria-label="Edit employee"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          className="action-button danger-action"
                          title="Delete employee"
                          aria-label="Delete employee"
                          onClick={() => setTarget(employee)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

      {target && (
        <div
          className="confirmation-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="confirmation-card">
            <Trash2 size={32} className="text-danger mb-3" />

            <h3 id="delete-title">Remove employee?</h3>

            <p className="text-secondary">
              You are about to delete{' '}
              <strong>
                {target.first_name} {target.last_name}
              </strong>
              . This action cannot be undone.
            </p>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="btn btn-outline-secondary"
                disabled={deleting}
                onClick={() => setTarget(null)}
              >
                Cancel
              </button>

              <button
                className="btn btn-danger"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? 'Removing...' : 'Remove employee'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
