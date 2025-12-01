import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
    const [doctors, setDoctors] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [minExperience, setMinExperience] = useState('');
    const [maxFees, setMaxFees] = useState('');

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/doctors');
                setDoctors(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchDoctors();
    }, []);

    const filteredDoctors = doctors.filter(doctor => {
        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesExperience = minExperience ? doctor.experience >= parseInt(minExperience) : true;
        const matchesFees = maxFees ? doctor.fees <= parseInt(maxFees) : true;

        return matchesSearch && matchesExperience && matchesFees;
    });

    return (
        <div>
            <section className="hero">
                <div className="container">
                    <h1>Find Your Doctor</h1>
                    <p>Book appointments with the best doctors in your area easily and quickly.</p>
                    <div className="form-group" style={{ maxWidth: '500px', margin: '0 auto' }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search by doctor name or specialization..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Min Experience (years)"
                                value={minExperience}
                                onChange={(e) => setMinExperience(e.target.value)}
                            />
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Max Fees ($)"
                                value={maxFees}
                                onChange={(e) => setMaxFees(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div className="container" style={{ padding: '4rem 1rem' }}>
                <h2 className="mb-4">Our Doctors</h2>
                <div className="grid grid-3">
                    {filteredDoctors.map(doctor => (
                        <div key={doctor.id} className="card">
                            <img
                                src={doctor.image ? `http://localhost:5000/${doctor.image}` : 'https://via.placeholder.com/300x200?text=Doctor'}
                                alt={doctor.name}
                                className="doctor-img"
                            />
                            <h3>Dr. {doctor.name}</h3>
                            <p className="text-light">{doctor.specialization}</p>
                            <div style={{ color: '#f39c12', margin: '0.5rem 0' }}>
                                {doctor.avg_rating ? (
                                    <>
                                        {'★'.repeat(Math.round(doctor.avg_rating))}
                                        {'☆'.repeat(5 - Math.round(doctor.avg_rating))}
                                        <span style={{ color: '#666', fontSize: '0.9rem', marginLeft: '0.5rem' }}>
                                            ({doctor.review_count} reviews)
                                        </span>
                                    </>
                                ) : (
                                    <span style={{ color: '#666', fontSize: '0.9rem' }}>No reviews yet</span>
                                )}
                            </div>
                            <p className="mt-2">Experience: {doctor.experience} years</p>
                            <p>Fees: ${doctor.fees}</p>
                            <Link to={`/book/${doctor.id}`} className="btn btn-primary mt-4" style={{ width: '100%', textAlign: 'center' }}>
                                Book Appointment
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
