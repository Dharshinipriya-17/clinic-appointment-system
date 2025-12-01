import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const AdminDashboard = () => {
    const [doctors, setDoctors] = useState([]);
    const [unapprovedDoctors, setUnapprovedDoctors] = useState([]);
    const [stats, setStats] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchDoctors();
        fetchUnapprovedDoctors();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/stats');
            setStats(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchDoctors = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors');
            setDoctors(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchUnapprovedDoctors = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors/admin/unapproved');
            setUnapprovedDoctors(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleApprove = async (id) => {
        try {
            await axios.put(`http://localhost:5000/api/doctors/admin/approve/${id}`);
            toast.success('Doctor approved');
            fetchUnapprovedDoctors();
            fetchDoctors();
        } catch (err) {
            toast.error('Failed to approve doctor');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this doctor?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/doctors/admin/delete/${id}`);
            toast.success('Doctor deleted');
            fetchDoctors();
            fetchUnapprovedDoctors();
        } catch (err) {
            toast.error('Failed to delete doctor');
        }
    };

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="mb-4">
                    <h3>Admin Panel</h3>
                </div>
                <button
                    className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Overview
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'unapproved' ? 'active' : ''}`}
                    onClick={() => setActiveTab('unapproved')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Pending Approvals
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    All Doctors
                </button>
            </aside>

            <main className="main-content">
                <h2 className="mb-4">
                    {activeTab === 'overview' && 'Dashboard Overview'}
                    {activeTab === 'unapproved' && 'Pending Approvals'}
                    {activeTab === 'all' && 'All Doctors'}
                </h2>

                {activeTab === 'overview' && stats && (
                    <div>
                        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            <div className="card" style={{ textAlign: 'center' }}>
                                <h3>{stats.totalAppointments}</h3>
                                <p>Total Appointments</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center' }}>
                                <h3>{stats.totalDoctors}</h3>
                                <p>Total Doctors</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center' }}>
                                <h3>{stats.totalPatients}</h3>
                                <p>Total Patients</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center' }}>
                                <h3>${stats.totalRevenue}</h3>
                                <p>Total Revenue</p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div className="card" style={{ height: '400px' }}>
                                <h3 className="mb-4">Appointments per Day</h3>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.dailyAppointments}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="count" fill="#8884d8" name="Appointments" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="card" style={{ height: '400px' }}>
                                <h3 className="mb-4">Appointment Status</h3>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={stats.statusDistribution}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={120}
                                            fill="#8884d8"
                                            dataKey="count"
                                            nameKey="status"
                                        >
                                            {stats.statusDistribution && stats.statusDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="card" style={{ height: '400px', marginBottom: '2rem' }}>
                            <h3 className="mb-4">Top Performing Doctors</h3>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.topDoctors} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" allowDecimals={false} />
                                    <YAxis dataKey="name" type="category" width={150} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="count" fill="#82ca9d" name="Appointments" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab !== 'overview' && (
                    <div className="grid">
                        {(activeTab === 'unapproved' ? unapprovedDoctors : doctors).map(doctor => (
                            <div key={doctor.id} className="card flex justify-between items-center">
                                <div className="flex gap-4 items-center">
                                    <img
                                        src={doctor.image ? `http://localhost:5000/${doctor.image}` : 'https://via.placeholder.com/100'}
                                        alt={doctor.name}
                                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                    <div>
                                        <h4>Dr. {doctor.name}</h4>
                                        <p className="text-light">{doctor.specialization}</p>
                                        <p className="text-light text-sm">{doctor.email}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {activeTab === 'unapproved' && (
                                        <button onClick={() => handleApprove(doctor.id)} className="btn btn-primary">Approve</button>
                                    )}
                                    <button onClick={() => handleDelete(doctor.id)} className="btn btn-danger">Delete</button>
                                </div>
                            </div>
                        ))}
                        {(activeTab === 'unapproved' ? unapprovedDoctors : doctors).length === 0 && (
                            <p>No doctors found.</p>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
