export const getCurrentUser = () => {
  const userId = localStorage.getItem('userId');
  const userRole = localStorage.getItem('userRole');
  const token = localStorage.getItem('token');

  if (!userId || !userRole || !token) {
    return null;
  }

  return {
    id: userId,
    role: userRole,
    token: token
  };
};

export const isAuthenticated = () => {
  return !!getCurrentUser();
};