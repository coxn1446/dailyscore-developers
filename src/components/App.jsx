import React, { lazy, Suspense, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Routes, Route, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { clearUser, selectAuthLoading, selectIsAuthenticated, selectUser, setUser } from '../store/auth.reducer';
import { fetchCurrentUser } from '../helpers/authHelpers';
import { guestNight } from '../helpers/guestCache';
import { onSessionLost } from '../helpers/sessionClient';
import { needsHandle, needsPolicy } from '../helpers/identity';
import { applyNightMode } from '../utils/nightMode';
import { safeInternalPath } from '../utils/internalPath';
import PolicyAcceptanceDialog from './Auth/PolicyAcceptanceDialog';
import DevelopersShell from './Developers/DevelopersShell';
import Loading from './Loading/Loading';

const DevelopersLanding = lazy(() => import('../routes/DevelopersLanding'));
const Developers = lazy(() => import('../routes/Developers'));
const DevelopersBrand = lazy(() => import('../routes/DevelopersBrand'));
const DevelopersApps = lazy(() => import('../routes/DevelopersApps'));
const DevelopersAppForm = lazy(() => import('../routes/DevelopersAppForm'));
const DevelopersSupport = lazy(() => import('../routes/DevelopersSupport'));
const Login = lazy(() => import('../routes/Login'));
const Register = lazy(() => import('../routes/Register'));
const ForgotPassword = lazy(() => import('../routes/ForgotPassword'));
const ResetPassword = lazy(() => import('../routes/ResetPassword'));
const VerifyEmail = lazy(() => import('../routes/VerifyEmail'));
const TermsOfService = lazy(() => import('../routes/Legal').then((mod) => ({ default: mod.TermsOfService })));
const Privacy = lazy(() => import('../routes/Legal').then((mod) => ({ default: mod.Privacy })));
const AccountDeletion = lazy(() => import('../routes/Legal').then((mod) => ({ default: mod.AccountDeletion })));

const GuestOnlyRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectAuthLoading);
  const user = useSelector(selectUser);
  const [searchParams] = useSearchParams();

  if (isLoading) return <Loading />;
  if (isAuthenticated && needsHandle(user)) {
    const next = safeInternalPath(searchParams.get('next'));
    return <Navigate to={next ? `/register?next=${encodeURIComponent(next)}` : '/register'} replace />;
  }
  if (isAuthenticated) {
    const next = safeInternalPath(searchParams.get('next'));
    return <Navigate to={next || '/'} replace />;
  }
  return children;
};

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectAuthLoading);
  const user = useSelector(selectUser);
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (!isAuthenticated) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  if (needsHandle(user)) return <Navigate to="/register" replace />;
  return children;
};

const App = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const authLoading = useSelector(selectAuthLoading);

  useEffect(() => {
    if (authLoading) return;
    applyNightMode(user ? user.night_mode === true : guestNight());
  }, [authLoading, user]);

  useEffect(() => onSessionLost(() => {
    dispatch(clearUser());
  }), [dispatch]);

  useEffect(() => {
    const loadSession = async () => {
      const nextUser = await fetchCurrentUser();
      if (nextUser) dispatch(setUser(nextUser));
      else dispatch(clearUser());
    };
    loadSession();
  }, [dispatch]);

  return (
    <>
      {createPortal(
        <Toaster
          position="top-center"
          containerStyle={{
            top: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)',
            zIndex: 9999,
          }}
          toastOptions={{
            style: {
              background: 'var(--color-background)',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-primary)',
              borderRadius: 0,
              boxShadow: 'none',
              fontFamily: 'var(--font-sans)',
            },
          }}
        />,
        document.body
      )}
      {!authLoading && needsPolicy(user) ? <PolicyAcceptanceDialog /> : null}
      <DevelopersShell>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<DevelopersLanding />} />
            <Route path="/docs" element={<Developers />} />
            <Route path="/brand" element={<DevelopersBrand />} />
            <Route
              path="/support"
              element={(
                <ProtectedRoute>
                  <DevelopersSupport />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/support/:supportRequestId"
              element={(
                <ProtectedRoute>
                  <DevelopersSupport />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/apps"
              element={(
                <ProtectedRoute>
                  <DevelopersApps />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/apps/new"
              element={(
                <ProtectedRoute>
                  <DevelopersAppForm />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/apps/:clientId"
              element={(
                <ProtectedRoute>
                  <DevelopersAppForm />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/login"
              element={(
                <GuestOnlyRoute>
                  <Login />
                </GuestOnlyRoute>
              )}
            />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/account-deletion" element={<AccountDeletion />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </DevelopersShell>
    </>
  );
};

export default App;
