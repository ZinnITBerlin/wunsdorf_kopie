const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  if (isSignUp) {
    // SIGN UP FLOW
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) {
        setError(`Sign up failed: ${signUpError.message}`);
        setLoading(false);
        return;
      }

      if (data.user) {
        // Show success message instead of auto-login
        setError(`Account created successfully! Please sign in.`);
        setIsSignUp(false); // Switch back to sign in
        setEmail(email); // Keep email filled
        setPassword(''); // Clear password
        setFullName('');
      }
    } catch (err: any) {
      setError(`Error: ${err.message}`);
    }
  } else {
    // SIGN IN FLOW
    try {
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        // More specific error messages
        if (signInError.message.includes('Invalid login credentials')) {
          setError('Invalid email or password');
        } else if (signInError.message.includes('Email not confirmed')) {
          setError('Please check your email to confirm your account');
        } else {
          setError(`Sign in failed: ${signInError.message}`);
        }
      }
    } catch (err: any) {
      setError(`Error: ${err.message}`);
    }
  }
  
  setLoading(false);
};
