import { Navigate } from 'react-router-dom';

import { useAuthRedirect } from './useAuthRedirect';

export default function Signup() {
  const { state } = useAuthRedirect();

  return <Navigate to="/login" replace state={state} />;
}
