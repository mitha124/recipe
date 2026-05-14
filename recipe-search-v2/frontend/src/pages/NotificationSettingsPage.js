import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Redirect to the unified NotificationPage
const NotificationSettingsPage = () => {
  const navigate = useNavigate();
  useEffect(() => { navigate('/notifications', { replace: true }); }, [navigate]);
  return null;
};

export default NotificationSettingsPage;
