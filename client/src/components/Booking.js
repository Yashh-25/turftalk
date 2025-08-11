// client/src/components/Booking.js
import React, { useState } from 'react';

const Booking = () => {
    const [complex, setComplex] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage(`Booking request for ${complex} on ${date} at ${time} has been sent!`);
        console.log({ complex, date, time });
    };

    return (
        <div>
            <h3>Book a Sports Complex</h3>
            <p>This is a placeholder page for booking facilities.</p>
            {message && <div className="alert alert-success">{message}</div>}
            <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                    <label>Complex Name</label>
                    <input type="text" className="form-control" required onChange={e => setComplex(e.target.value)} />
                </div>
                <div className="form-group mb-3">
                    <label>Date</label>
                    <input type="date" className="form-control" required onChange={e => setDate(e.target.value)} />
                </div>
                <div className="form-group mb-3">
                    <label>Time Slot</label>
                    <input type="time" className="form-control" required onChange={e => setTime(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary">Request Booking</button>
            </form>
        </div>
    );
};

export default Booking;