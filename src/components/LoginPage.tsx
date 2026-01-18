import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Building2 } from 'lucide-react';
import { supabase } from '../lib/supabase'; // Add this import

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  
  // Add these states for signup
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isSignUp) {
      // SIGN UP FLOW
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        setError(error.message);
      } else if (data.user) {
        // After signup, immediately sign in
        const { error: signInError } = await signIn(email, password);
        if (signInError) {
          setError('Account created but failed to sign in. Please try logging in.');
        }
      }
    } else {
      // SIGN IN FLOW (existing code)
      const { error } = await signIn(email, password);
      if (error) {
        setError('Invalid email or password');
      }
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#8D784A] to-[#005a7a] rounded-xl flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-[#FEFEFE]" />
            </div>
            <h1 className="text-2xl font-bold text-[#8D784A]">Construction Portal</h1>
            <p className="text-[#8D784A] mt-1">
              {isSignUp ? 'Create your account' : 'Track your apartment progress'}
            </p>
          </div>

          {/* Toggle between Sign In / Sign Up */}
          <div className="flex mb-6 border-b border-[#CCBBA1]">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-2 text-center font-medium ${
                !isSignUp
                  ? 'border-b-2 border-[#8D784A] text-[#8D784A]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-2 text-center font-medium ${
                isSignUp
                  ? 'border-b-2 border-[#8D784A] text-[#8D784A]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Full Name Field (only for signup) */}
            {isSignUp && (
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-[#8D784A] mb-2">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={isSignUp}
                  className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#8D784A] mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#8D784A] mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                placeholder={isSignUp ? "Choose a password" : "Enter your password"}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#8D784A] text-[#FEFEFE] py-3 rounded-lg font-medium hover:bg-[#005a7a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading 
                ? (isSignUp ? 'Creating account...' : 'Signing in...')
                : (isSignUp ? 'Create Account' : 'Sign In')
              }
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#CCBBA1]">
            <p className="text-center text-sm text-[#8D784A]">
              Powered by <span className="font-semibold">GG Projekte</span>
            </p>
            {isSignUp && (
              <p className="text-center text-xs text-gray-500 mt-2">
                Note: After signup, contact admin to set your role (buyer/admin/viewer)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
