import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="logo">ClinicSys</Link>
                <div className="nav-links">
                    <Link to="/">Home</Link>
                    {user ? (
                        <>
                            {user.role === 'patient' && <Link to="/patient-dashboard">Dashboard</Link>}
                            {user.role === 'doctor' && <Link to="/doctor-dashboard">Dashboard</Link>}
                            {user.role === 'admin' && <Link to="/admin-dashboard">Dashboard</Link>}
                            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Patient Login</Link>
                            <Link to="/doctor-login">Doctor Login</Link>
                            <Link to="/register" className="btn btn-primary">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
