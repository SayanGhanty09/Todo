import React, { useState } from 'react';

function Login({ onLogin, onSignup }) {
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isSignup) {
                if (!name || !email || !password) {
                    setError('Please fill in all fields');
                    setLoading(false);
                    return;
                }
                await onSignup({ name, email, password });
            } else {
                if (!email || !password) {
                    setError('Please enter email and password');
                    setLoading(false);
                    return;
                }
                await onLogin(email, password);
            }
        } catch (err) {
            setError(err.message || 'An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h1>{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
            <p className="welcome-text">
                {isSignup ? 'Join Task Master today.' : 'Please enter your details to continue.'}
            </p>

            <form className="login-form" onSubmit={handleSubmit}>
                {isSignup && (
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                    />
                )}
                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                />

                {error && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '-0.5rem' }}>{error}</p>}

                <button type="submit" className="btn-add" disabled={loading}>
                    {loading ? 'Processing...' : (isSignup ? 'Sign Up' : 'Login')}
                </button>
            </form>

            <p style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {isSignup ? "Already have an account?" : "Don't have an account?"}{' '}
                <button
                    onClick={() => {
                        setIsSignup(!isSignup);
                        setError('');
                    }}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--primary)',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                    disabled={loading}
                >
                    {isSignup ? 'Login' : 'Sign Up'}
                </button>
            </p>
        </div>
    );
}

export default Login;
