import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const DoctorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [profile, setProfile] = useState({
        specialization: '',
        experience: '',
        fees: '',
        bio: '',
        image: null
    });
    const [activeTab, setActiveTab] = useState('appointments');
    const [prescriptionData, setPrescriptionData] = useState({ diagnosis: '', medicines: '', notes: '', appointment_id: null });
    const [showPrescriptionForm, setShowPrescriptionForm] = useState(null); // appointment id

    useEffect(() => {
        fetchAppointments();
        fetchProfile();
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/appointments/doctor-appointments');
            setAppointments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProfile = async () => {
        try {
            const allDocs = await axios.get('http://localhost:5000/api/doctors');
            const myProfile = allDocs.data.find(d => d.user_id === user.id);
            if (myProfile) {
                setProfile({
                    specialization: myProfile.specialization,
                    experience: myProfile.experience,
                    fees: myProfile.fees,
                    bio: myProfile.bio,
                    image: null
                });
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/appointments/status/${id}`, { status });
            toast.success(`Appointment ${status}`);
            fetchAppointments();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('specialization', profile.specialization);
        formData.append('experience', profile.experience);
        formData.append('fees', profile.fees);
        formData.append('bio', profile.bio);
        if (profile.image) {
            formData.append('image', profile.image);
        }

        try {
            await axios.put('http://localhost:5000/api/doctors/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Profile updated successfully');
        } catch (err) {
            toast.error('Failed to update profile');
        }
    };

    const handlePrescriptionSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/prescriptions', {
                appointment_id: prescriptionData.appointment_id,
                diagnosis: prescriptionData.diagnosis,
                medicines: prescriptionData.medicines,
                notes: prescriptionData.notes
            });
            toast.success('Prescription added successfully');
            setShowPrescriptionForm(null);
            setPrescriptionData({ diagnosis: '', medicines: '', notes: '', appointment_id: null });
        } catch (err) {
            console.error(err);
            toast.error('Failed to add prescription');
        }
    };

    const events = appointments.map(apt => {
        const dateStr = new Date(apt.appointment_date).toISOString().split('T')[0];
        const start = new Date(`${dateStr}T${apt.appointment_time}`);
        const end = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour duration

        return {
            title: `${apt.patient_name} - ${apt.status}`,
            start,
            end,
            resource: apt
        };
    });

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="mb-4">
                    <h3>Dr. {user.name}</h3>
                    <p className="text-light">Doctor Dashboard</p>
                </div>
                <button
                    className={`sidebar-link ${activeTab === 'appointments' ? 'active' : ''}`}
                    onClick={() => setActiveTab('appointments')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Appointments
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'calendar' ? 'active' : ''}`}
                    onClick={() => setActiveTab('calendar')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Calendar
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Profile Settings
                </button>
            </aside>

            <main className="main-content">
                {activeTab === 'appointments' && (
                    <div>
                        <h2 className="mb-4">Appointments</h2>
                        <div className="grid">
                            {appointments.map(apt => (
                                <div key={apt.id} className="card">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h4>{apt.patient_name}</h4>
                                            <p className="text-light">{new Date(apt.appointment_date).toLocaleDateString()} at {apt.appointment_time}</p>
                                            <p>Phone: {apt.phone}</p>
                                            <span className={`badge badge-${apt.status}`}>{apt.status}</span>
                                        </div>
                                        {apt.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleStatusUpdate(apt.id, 'approved')} className="btn btn-primary">Approve</button>
                                                <button onClick={() => handleStatusUpdate(apt.id, 'rejected')} className="btn btn-danger">Reject</button>
                                            </div>
                                        )}
                                        {apt.status === 'approved' && (
                                            <button
                                                className="btn btn-outline"
                                                onClick={() => {
                                                    setShowPrescriptionForm(apt.id);
                                                    setPrescriptionData({ ...prescriptionData, appointment_id: apt.id });
                                                }}
                                            >
                                                Prescribe
                                            </button>
                                        )}
                                    </div>

                                    {showPrescriptionForm === apt.id && (
                                        <form onSubmit={handlePrescriptionSubmit} style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                                            <div className="form-group">
                                                <label>Diagnosis</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={prescriptionData.diagnosis}
                                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, diagnosis: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Medicines</label>
                                                <textarea
                                                    className="form-control"
                                                    value={prescriptionData.medicines}
                                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, medicines: e.target.value })}
                                                    placeholder="e.g. Paracetamol 500mg - 1-0-1"
                                                    required
                                                ></textarea>
                                            </div>
                                            <div className="form-group">
                                                <label>Notes</label>
                                                <textarea
                                                    className="form-control"
                                                    value={prescriptionData.notes}
                                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, notes: e.target.value })}
                                                ></textarea>
                                            </div>
                                            <div className="flex gap-2">
                                                <button type="submit" className="btn btn-primary">Save Prescription</button>
                                                <button type="button" className="btn btn-danger" onClick={() => setShowPrescriptionForm(null)}>Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            ))}
                            {appointments.length === 0 && <p>No appointments found.</p>}
                        </div>
                    </div>
                )}

                {activeTab === 'calendar' && (
                    <div>
                        <h2 className="mb-4">Schedule</h2>
                        <div style={{ height: '500px', background: 'white', padding: '1rem', borderRadius: '8px', color: 'black' }}>
                            <Calendar
                                localizer={localizer}
                                events={events}
                                startAccessor="start"
                                endAccessor="end"
                                style={{ height: '100%' }}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div style={{ maxWidth: '600px' }}>
                        <h2 className="mb-4">Edit Profile</h2>
                        <form onSubmit={handleProfileUpdate} className="card">
                            <div className="form-group">
                                <label className="form-label">Specialization</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={profile.specialization}
                                    onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Experience (Years)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={profile.experience}
                                    onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Consultation Fees ($)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={profile.fees}
                                    onChange={(e) => setProfile({ ...profile, fees: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Bio</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={profile.bio}
                                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Profile Image</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    onChange={(e) => setProfile({ ...profile, image: e.target.files[0] })}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary">Save Changes</button>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DoctorDashboard;
