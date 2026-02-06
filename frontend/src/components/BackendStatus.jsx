import { useState, useEffect } from 'react';
import api from '../utils/api';

const BackendStatus = () => {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState('');

  useEffect(() => {
    checkBackend();
  }, []);

  const checkBackend = async () => {
    try {
      // Use axios directly to avoid token requirement for health check
      const axios = (await import('axios')).default;
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const baseURL = API_URL.replace('/api', '');
      const response = await axios.get(`${baseURL}/api/health`, { 
        timeout: 3000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (response.data.status === 'OK') {
        setStatus('online');
        setError('');
      } else {
        setStatus('error');
        setError('Backend returned an error');
      }
    } catch (error) {
      setStatus('offline');
      setError('Backend server is not running on port 5001. Please start it with: cd backend && npm run dev');
    }
  };

  if (status === 'offline') {
    return (
      <div style={{
        background: '#fee',
        color: '#c33',
        padding: '1rem',
        margin: '1rem',
        borderRadius: '4px',
        textAlign: 'center'
      }}>
        <strong>⚠️ Backend Server Offline</strong>
        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>
          {error}
        </p>
      </div>
    );
  }

  return null;
};

export default BackendStatus;

