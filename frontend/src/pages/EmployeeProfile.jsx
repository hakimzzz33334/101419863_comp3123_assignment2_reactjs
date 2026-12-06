
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  Pencil,
  Mail,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  UserRound,
  Fingerprint
} from 'lucide-react';

import {
  fetchEmployee,
  pictureUrl,
  formatSalary,
  formatDate,
  errorMessage
} from '../services/employeeService';

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="profile-detail-item">
      <div className="detail-symbol">
        <Icon size={21} />
      </div>

      <div>
        <span className="small text-secondary">
          {label}
        </span>
        <strong className="d-block text-break">
          {value || 'Not available'}
        </strong>
      </div>
    </div>
  );
}

export default function EmployeeProfile() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      setEmployee(null);

      try {
        const record = await fetchEmployee(id);

        if (active) {
          setEmployee(record);
        }
      } catch (err) {
        if (active) {
          setError(errorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>

      <Link to="/employees" className="back-link">
        <ArrowLeft size={18} />
        Back to directory
      </Link>

      <div className="page-heading">
        <div className="page-heading-icon">
          <UserRound size={28} />
        </div>

        <div>
          <span className="section-label">
            EMPLOYEE DIRECTORY
          </span>

          <h1>Employee profile</h1>

          <p className="text-secondary mb-0">
            Personal and professional information.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-directory">
          <div
            className="spinner-border text-success"
            role="status"
          />
          <p className="mt-3">Loading employee profile...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : employee ? (
        <div className="row g-4">

          {/* Employee identity */}
          <div className="col-lg-4">
            <section className="profile-summary">

              <div className="profile-cover" />

              <div className="profile-summary-body">

                <div className="large-profile-avatar">
                  {employee.profile_picture && (
                    <img
                      src={pictureUrl(employee.profile_picture)}
                      alt={`${employee.first_name} ${employee.last_name}`}
                      onError={event => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <span>
                    {employee.first_name?.charAt(0)}
                    {employee.last_name?.charAt(0)}
                  </span>
                </div>

                <h2 className="mt-3 text-break">
                  {employee.first_name} {employee.last_name}
                </h2>

                <p className="text-secondary">
                  {employee.position}
                </p>

                <span className="department-tag">
                  {employee.department}
                </span>

                <hr className="my-4" />

                <Link
                  to={`/employees/${id}/edit`}
                  className="btn btn-brand w-100"
                >
                  <Pencil size={17} />
                  Edit employee
                </Link>

              </div>

            </section>
          </div>

          {/* Employee information */}
          <div className="col-lg-8">

            <section className="editor-panel mb-4">
              <div className="editor-section-heading">
                <UserRound size={23} />

                <div>
                  <h4>Personal information</h4>
                  <p>Identity and contact details.</p>
                </div>
              </div>

              <div className="profile-detail-grid mt-4">

                <DetailItem
                  icon={UserRound}
                  label="Full name"
                  value={`${employee.first_name} ${employee.last_name}`}
                />

                <DetailItem
                  icon={Mail}
                  label="Email address"
                  value={employee.email}
                />

              </div>
            </section>

            <section className="editor-panel">

              <div className="editor-section-heading">
                <BriefcaseBusiness size={23} />

                <div>
                  <h4>Employment information</h4>
                  <p>Role, compensation and joining details.</p>
                </div>
              </div>

              <div className="profile-detail-grid mt-4">

                <DetailItem
                  icon={Building2}
                  label="Department"
                  value={employee.department}
                />

                <DetailItem
                  icon={BriefcaseBusiness}
                  label="Position"
                  value={employee.position}
                />

                <DetailItem
                  icon={Wallet}
                  label="Salary"
                  value={formatSalary(employee.salary)}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Joining date"
                  value={formatDate(employee.date_of_joining)}
                />

              </div>

              <hr className="my-4" />

              <DetailItem
                icon={Fingerprint}
                label="Employee reference ID"
                value={employee._id}
              />

            </section>

          </div>
        </div>
      ) : (
        <div className="alert alert-warning">
          Employee record unavailable.
        </div>
      )}

    </div>
  );
}
