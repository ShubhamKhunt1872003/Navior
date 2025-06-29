// components/PrivateRoute.tsx
import { Navigate } from "react-router-dom";
import { motion } from 'framer-motion';

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  
  return isAuthenticated ? (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}  
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  ) : (
    <Navigate to="/auth" replace />
  );
};

export default PrivateRoute;