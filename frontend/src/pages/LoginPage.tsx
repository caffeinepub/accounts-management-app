import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useActor } from '../hooks/useActor';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserRole } from '../hooks/useQueries';
import { UserRole } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, LogIn, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginStatus, identity, isInitializing } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useGetCallerUserRole();
  const [hasTriedLogin, setHasTriedLogin] = useState(false);

  // Once we have identity + role, redirect appropriately
  useEffect(() => {
    if (identity && role && !roleLoading) {
      if (role === UserRole.admin) {
        navigate({ to: '/admin-dashboard/purchase-orders' });
      } else if (role === UserRole.user) {
        navigate({ to: '/user-dashboard/purchase-orders' });
      }
    }
  }, [identity, role, roleLoading, navigate]);

  const handleLogin = () => {
    setHasTriedLogin(true);
    login();
  };

  const isLoggingIn = loginStatus === 'logging-in';
  const isError = loginStatus === 'loginError' && hasTriedLogin;

  if (isInitializing) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: 'url(/assets/generated/login-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-teal-900/70 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 py-8 flex flex-col items-center gap-8">
        {/* Logo & Branding */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-modal overflow-hidden">
            <img
              src="/assets/generated/logo-mark.dim_256x256.png"
              alt="AccountsFlow Logo"
              className="w-16 h-16 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-white"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg></div>';
              }}
            />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">AccountsFlow</h1>
            <p className="text-teal-200 text-sm mt-1 font-medium">Accounts Management System</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-modal">
          <div className="mb-6">
            <h2 className="text-xl font-display font-semibold text-white">Welcome Back</h2>
            <p className="text-teal-200 text-sm mt-1">Sign in to access your account</p>
          </div>

          {isError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-400/30 text-red-200 text-sm">
              Login failed. Please try again.
            </div>
          )}

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
              <ShieldCheck className="w-8 h-8 text-teal-300 mx-auto mb-2" />
              <p className="text-teal-100 text-sm">
                This app uses Internet Identity for secure authentication. Click below to sign in.
              </p>
            </div>

            <Button
              onClick={handleLogin}
              disabled={isLoggingIn || (!!identity && roleLoading)}
              className="w-full h-12 bg-teal-500 hover:bg-teal-400 text-white font-semibold rounded-xl text-base transition-all duration-200 shadow-lg"
            >
              {isLoggingIn || (identity && roleLoading) ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {identity && roleLoading ? 'Loading...' : 'Signing in...'}
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-teal-300/70 text-xs text-center">
          Secure • Decentralized • Reliable
        </p>
      </div>
    </div>
  );
}
