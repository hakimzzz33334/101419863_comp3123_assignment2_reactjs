
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';

import EmployeeEditor from '../components/EmployeeEditor';

import {
  addEmployee,
  errorMessage
} from '../services/employeeService';

export default function AddEmployee() {
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(details, image) {
    setBusy(true);
    setError('');

    try {
      await addEmployee(details, image);

      navigate('/employees', {
        replace: true,
        state: {
          message: 'New employee successfully added to your team.'
        }
      });
    } catch (err) {
      setError(errorMessage(err));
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
          <UserPlus size={28} />
        </div>

        <div>
          <span className="section-label">
            TEAM MANAGEMENT
          </span>

          <h1>Add a new employee</h1>

          <p className="text-secondary mb-0">
            Enter employee information to create a new profile.
          </p>
        </div>

      </div>

      <EmployeeEditor
        onSave={handleSave}
        busy={busy}
        serverError={error}
      />

    </div>
  );
}
