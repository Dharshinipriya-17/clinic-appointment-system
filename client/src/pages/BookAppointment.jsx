import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const BookAppointment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [formData, setFormData] = useState({
        appointment_date: '',
        appointment_time: ''
    });

    useEffect(() => {
        const fetchDoctor = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/doctors/${id}`);
                setDoctor(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchDoctor();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/appointments/book', {
                doctor_id: id,
                ...formData
            });
            toast.success('Appointment booked successfully');
            navigate('/patient-dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        }
    };

    if (!doctor) return <div className="container mt-4">Loading...</div>;

    return (
        <div className="container" style={{ maxWidth: '600px', marginTop: '4rem' }}>
            <div className="card">
                <div className="flex gap-4 items-center mb-6">
                    <img
                        src={doctor.image ? `http://localhost:5000/${doctor.image}` : 'https://via.placeholder.com/100'}
                        alt={doctor.name}
                        style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                        <h2>Dr. {doctor.name}</h2>
                        <p className="text-light">{doctor.specialization}</p>
                        <p>Fees: ${doctor.fees}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Date</label>
                        <input
                            type="date"
                            className="form-control"
                            value={formData.appointment_date}
                            onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                            required
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Time</label>
                        <input
                            type="time"
                            className="form-control"
                            value={formData.appointment_time}
                            onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Confirm Booking</button>
                </form>
            </div>
        </div>
    );
};

export default BookAppointment;
