import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const DoctorLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', formData);

            if (res.data.user.role !== 'doctor') {
                toast.error('Access denied. This portal is for doctors only.');
                return;
            }

            login(res.data.token, res.data.user);
            toast.success('Welcome back, Doctor');
            navigate('/doctor-dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="container" style={{ maxWidth: '400px', marginTop: '4rem' }}>
            <div className="card" style={{ borderTop: '4px solid #3498db', boxShadow: '0 4px 20px rgba(52, 152, 219, 0.15)' }}>
                <div className="text-center mb-4">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🩺</div>
                    <h2 style={{ color: '#3498db' }}>Doctor Portal</h2>
                    <p className="text-light">Secure Login for Medical Professionals</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            placeholder="doctor@clinic.com"
                            style={{ borderColor: '#3498db' }}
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
                            style={{ borderColor: '#3498db' }}
                        />
                    </div>
                    <button type="submit" className="btn" style={{ width: '100%', backgroundColor: '#3498db', color: 'white', border: 'none' }}>
                        Access Dashboard
                    </button>
                </form>
                <div className="text-center mt-4">
                    <hr style={{ margin: '1.5rem 0', opacity: 0.1 }} />
                    <p className="text-light text-sm">Not a doctor?</p>
                    <Link to="/login" className="btn btn-outline" style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.9rem', borderColor: '#2ecc71', color: '#2ecc71' }}>
                        Go to Patient Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default DoctorLogin;
