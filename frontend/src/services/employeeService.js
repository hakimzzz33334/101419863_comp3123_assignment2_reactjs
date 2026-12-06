
import http from './http';

const endpoint = '/emp/employees';

export async function fetchEmployees() {
  const response = await http.get(endpoint);
  return response.data.data;
}

export async function fetchEmployee(id) {
  const response = await http.get(`${endpoint}/${id}`);
  return response.data.data;
}

export async function findEmployees(department, position) {
  const params = {};

  if (department.trim()) {
    params.department = department.trim();
  }

  if (position.trim()) {
    params.position = position.trim();
  }

  if (!Object.keys(params).length) {
    return fetchEmployees();
  }

  const response = await http.get(`${endpoint}/search`, {
    params
  });

  return response.data.data;
}

function prepareEmployee(details, image) {
  const payload = new FormData();

  const fields = [
    'first_name',
    'last_name',
    'email',
    'position',
    'department',
    'salary',
    'date_of_joining'
  ];

  fields.forEach(field => {
    payload.append(field, details[field]);
  });

  if (image) {
    payload.append('profile_picture', image);
  }

  return payload;
}

export async function addEmployee(details, image) {
  const response = await http.post(
    endpoint,
    prepareEmployee(details, image)
  );

  return response.data.data;
}

export async function saveEmployee(id, details, image) {
  const response = await http.put(
    `${endpoint}/${id}`,
    prepareEmployee(details, image)
  );

  return response.data.data;
}

export async function removeEmployee(id) {
  await http.delete(endpoint, {
    params: { eid: id }
  });
}

export function pictureUrl(imagePath) {
  if (!imagePath) return null;

  const origin = new URL(
    import.meta.env.VITE_API_URL
  ).origin;

  return `${origin}${imagePath}`;
}

export function formatSalary(salary) {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(Number(salary));
}

export function formatDate(date) {
  if (!date) return 'Not available';

  return new Date(date).toLocaleDateString('en-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

export function errorMessage(error) {
  const status = error.response?.status;
  const data = error.response?.data;

  if (status === 429) {
    return 'Too many requests. Please try again later.';
  }

  if (status === 403 || status === 404) {
    return 'Employee not found or access denied.';
  }

  if (status === 409) {
    return data?.message || 'This record already exists.';
  }

  if (!error.response) {
    return 'Unable to connect to the server.';
  }

  if (Array.isArray(data?.errors)) {
    return data.errors.map(item =>
      item.msg || item.message
    ).join('. ');
  }

  return data?.message || 'Something went wrong.';
}
