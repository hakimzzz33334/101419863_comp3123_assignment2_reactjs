
import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserRoundPen } from 'lucide-react';

import EmployeeEditor from '../components/EmployeeEditor';

import {
  fetchEmployee,
  saveEmployee,
  errorMessage
} from '../services/employeeService';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError('');
      setEmployee(null);

      try {
        const record = await fetchEmployee(id);

        if (active) {
          setEmployee(record);
        }
      } catch (err) {
        if (active) {
          setLoadError(errorMessage(err));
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

  async function handleSave(details, image) {
    setBusy(true);
    setSaveError('');

    try {
      await saveEmployee(id, details, image);

      navigate('/employees', {
        replace: true,
        state: {
          message: 'Employee information updated successfully.'
        }
      });
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>

      <Link to="/employees" className="back-link">
        <ArrowLeft size={18} />
        Back to directory
      </Link>

      <div className="page-heading">

        <div className="page-heading-icon">
          <UserRoundPen size={28} />
        </div>

        <div>
          <span className="section-label">
            TEAM MANAGEMENT
          </span>

          <h1>Edit employee</h1>

          <p className="text-secondary mb-0">
            {employee
              ? `Manage information for ${employee.first_name} ${employee.last_name}.`
              : 'Update employee information and profile photo.'}
          </p>
        </div>

      </div>

      {loading ? (
        <div className="empty-directory">
          <div
            className="spinner-border text-success"
            role="status"
          />

          <p className="mt-3 text-secondary">
            Loading employee information...
          </p>
        </div>
      ) : loadError ? (
        <div className="alert alert-danger" role="alert">
          {loadError}
        </div>
      ) : employee ? (
        <EmployeeEditor
          key={id}
          employee={employee}
          onSave={handleSave}
          busy={busy}
          serverError={saveError}
        />
      ) : (
        <div className="alert alert-warning">
          Employee record unavailable.
        </div>
      )}

    </div>
  );
}
