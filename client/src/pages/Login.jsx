import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', formData);
            login(res.data.token, res.data.user);
            toast.success('Login successful');
            if (res.data.user.role === 'admin') navigate('/admin-dashboard');
            else if (res.data.user.role === 'doctor') navigate('/doctor-dashboard');
            else navigate('/patient-dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="container" style={{ maxWidth: '400px', marginTop: '4rem' }}>
            <div className="card" style={{ borderTop: '4px solid #2ecc71' }}> {/* Green accent for patients */}
                <div className="text-center mb-4">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
                    <h2 style={{ color: '#2ecc71' }}>Patient Login</h2>
                    <p className="text-light">Welcome back! Please login to your account.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            placeholder="patient@example.com"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn" style={{ width: '100%', backgroundColor: '#2ecc71', color: 'white', border: 'none' }}>Login</button>
                </form>
                <div className="text-center mt-4">
                    <p>Don't have an account? <Link to="/register" style={{ color: '#2ecc71' }}>Register</Link></p>
                    <hr style={{ margin: '1.5rem 0', opacity: 0.1 }} />
                    <p className="text-sm text-light">Are you a doctor?</p>
                    <Link to="/doctor-login" className="btn btn-outline" style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                        Go to Doctor Portal
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
