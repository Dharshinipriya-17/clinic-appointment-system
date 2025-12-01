import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const PatientDashboard = () => {
    const { user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [activeTab, setActiveTab] = useState('appointments');
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '', doctor_id: null });
    const [showReviewForm, setShowReviewForm] = useState(null); // appointment id

    useEffect(() => {
        fetchAppointments();
        fetchPrescriptions();
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/appointments/my-appointments');
            setAppointments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPrescriptions = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/prescriptions/my-prescriptions');
            setPrescriptions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/reviews', {
                doctor_id: reviewData.doctor_id,
                rating: reviewData.rating,
                comment: reviewData.comment
            });
            alert('Review submitted successfully!');
            setShowReviewForm(null);
            setReviewData({ rating: 5, comment: '', doctor_id: null });
        } catch (err) {
            console.error(err);
            alert('Failed to submit review');
        }
    };

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="mb-4">
                    <h3>{user.name}</h3>
                    <p className="text-light">Patient Dashboard</p>
                </div>
                <button
                    className={`sidebar-link ${activeTab === 'appointments' ? 'active' : ''}`}
                    onClick={() => setActiveTab('appointments')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    My Appointments
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'prescriptions' ? 'active' : ''}`}
                    onClick={() => setActiveTab('prescriptions')}
                    style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    Prescriptions
                </button>
            </aside>

            <main className="main-content">
                {activeTab === 'appointments' && (
                    <div>
                        <h2 className="mb-4">My Appointments</h2>
                        <div className="grid">
                            {appointments.map(apt => (
                                <div key={apt.id} className="card">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3>Dr. {apt.doctor_name}</h3>
                                            <p className="text-light">{apt.specialization}</p>
                                            <p className="mt-2">
                                                <strong>Date:</strong> {new Date(apt.appointment_date).toLocaleDateString()} <br />
                                                <strong>Time:</strong> {apt.appointment_time}
                                            </p>
                                            <p><strong>Fees:</strong> ${apt.fees}</p>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                            <span className={`badge badge-${apt.status}`}>{apt.status}</span>

                                            {apt.status === 'approved' && !apt.payment_status && (
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem' }}
                                                    onClick={async () => {
                                                        if (window.confirm(`Pay $${apt.fees} for this appointment?`)) {
                                                            try {
                                                                await axios.post('http://localhost:5000/api/payments', {
                                                                    appointment_id: apt.id,
                                                                    amount: apt.fees,
                                                                    payment_method: 'credit_card'
                                                                });
                                                                alert('Payment successful!');
                                                                fetchAppointments();
                                                            } catch (err) {
                                                                console.error(err);
                                                                alert('Payment failed');
                                                            }
                                                        }
                                                    }}
                                                >
                                                    Pay Now
                                                </button>
                                            )}

                                            {apt.payment_status === 'completed' && (
                                                <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>Paid</span>
                                            )}

                                            {apt.status === 'approved' && (
                                                <button
                                                    className="btn btn-outline"
                                                    style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem' }}
                                                    onClick={() => {
                                                        setShowReviewForm(apt.id);
                                                        setReviewData({ ...reviewData, doctor_id: apt.doctor_id });
                                                    }}
                                                >
                                                    Leave Review
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {showReviewForm === apt.id && (
                                        <form onSubmit={handleReviewSubmit} style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                                            <div className="form-group">
                                                <label>Rating:</label>
                                                <select
                                                    className="form-control"
                                                    value={reviewData.rating}
                                                    onChange={(e) => setReviewData({ ...reviewData, rating: parseInt(e.target.value) })}
                                                >
                                                    <option value="5">5 - Excellent</option>
                                                    <option value="4">4 - Good</option>
                                                    <option value="3">3 - Average</option>
                                                    <option value="2">2 - Poor</option>
                                                    <option value="1">1 - Terrible</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label>Comment:</label>
                                                <textarea
                                                    className="form-control"
                                                    value={reviewData.comment}
                                                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                                                    required
                                                ></textarea>
                                            </div>
                                            <div className="flex gap-2">
                                                <button type="submit" className="btn btn-primary">Submit</button>
                                                <button type="button" className="btn btn-danger" onClick={() => setShowReviewForm(null)}>Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            ))}
                            {appointments.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-light mb-4">You haven't booked any appointments yet.</p>
                                    <a href="/" className="btn btn-primary">Find a Doctor</a>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'prescriptions' && (
                    <div>
                        <h2 className="mb-4">My Prescriptions</h2>
                        <div className="grid">
                            {prescriptions.map(p => (
                                <div key={p.id} className="card">
                                    <h3>Dr. {p.doctor_name}</h3>
                                    <p className="text-light">{p.specialization}</p>
                                    <p className="text-sm text-light mb-2">Date: {new Date(p.appointment_date).toLocaleDateString()}</p>

                                    <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                                        <p><strong>Diagnosis:</strong> {p.diagnosis}</p>
                                        <p><strong>Medicines:</strong></p>
                                        <pre style={{ background: '#f8f9fa', padding: '0.5rem', borderRadius: '4px', whiteSpace: 'pre-wrap' }}>{p.medicines}</pre>
                                        {p.notes && <p><strong>Notes:</strong> {p.notes}</p>}
                                    </div>
                                </div>
                            ))}
                            {prescriptions.length === 0 && <p>No prescriptions found.</p>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PatientDashboard;
