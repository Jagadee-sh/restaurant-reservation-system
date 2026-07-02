import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('create');
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    date: '',
    timeSlot: '12:00-14:00',
    numberOfGuests: 2
  });

  const timeSlots = [
    '10:00-12:00',
    '12:00-14:00',
    '14:00-16:00',
    '16:00-18:00',
    '18:00-20:00',
    '20:00-22:00'
  ];

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchReservations();
    fetchTables();
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/reservations/my-reservations`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReservations(response.data.reservations);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch reservations' });
    }
  };

  const fetchTables = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/tables`);
      setTables(response.data.tables);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch tables' });
    }
  };

  const handleCreateReservation = async (e) => {
    e.preventDefault();
    if (!selectedTable) {
      setMessage({ type: 'error', text: 'Please select a table' });
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL}/reservations`,
        {
          tableId: selectedTable._id,
          date: formData.date,
          timeSlot: formData.timeSlot,
          numberOfGuests: formData.numberOfGuests
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Reservation created successfully!' });
      setFormData({ date: '', timeSlot: '12:00-14:00', numberOfGuests: 2 });
      setSelectedTable(null);
      fetchReservations();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to create reservation' 
      });
    }
    setLoading(false);
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      await axios.patch(
        `${process.env.REACT_APP_API_URL}/reservations/${reservationId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Reservation cancelled successfully!' });
      fetchReservations();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to cancel reservation' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      <div className="header">
        <h1>Restaurant Reservation System</h1>
        <div>
          <span style={{ marginRight: '20px' }}>
            Welcome, {user?.username} ({user?.role})
          </span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="container">
        {message.text && (
          <div className={message.type === 'error' ? 'error' : 'success'}>
            {message.text}
          </div>
        )}

        <div className="tabs">
          <div 
            className={`tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            Create Reservation
          </div>
          <div 
            className={`tab ${activeTab === 'view' ? 'active' : ''}`}
            onClick={() => setActiveTab('view')}
          >
            My Reservations
          </div>
        </div>

        {activeTab === 'create' && (
          <div className="card">
            <h2>Create New Reservation</h2>
            <form onSubmit={handleCreateReservation}>
              <div className="form-group">
                <label>Date:</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label>Time Slot:</label>
                <select
                  value={formData.timeSlot}
                  onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  required
                >
                  {timeSlots.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Number of Guests:</label>
                <input
                  type="number"
                  value={formData.numberOfGuests}
                  onChange={(e) => setFormData({ ...formData, numberOfGuests: parseInt(e.target.value) })}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Select a Table:</label>
                <div className="grid">
                  {tables
                    .filter(table => table.capacity >= formData.numberOfGuests)
                    .map(table => (
                    <div
                      key={table._id}
                      className={`table-card ${selectedTable?._id === table._id ? 'selected' : ''}`}
                      onClick={() => setSelectedTable(table)}
                    >
                      <h3>Table {table.tableNumber}</h3>
                      <p>Capacity: {table.capacity} guests</p>
                      <p>Status: {table.isAvailable ? 'Available' : 'Unavailable'}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Reservation'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'view' && (
          <div className="card">
            <h2>My Reservations</h2>
            {reservations.length === 0 ? (
              <p>No reservations found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Table</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map(reservation => (
                    <tr key={reservation._id}>
                      <td>{formatDate(reservation.date)}</td>
                      <td>{reservation.timeSlot}</td>
                      <td>Table {reservation.table?.tableNumber}</td>
                      <td>{reservation.numberOfGuests}</td>
                      <td>
                        <span className={`badge badge-${reservation.status}`}>
                          {reservation.status}
                        </span>
                      </td>
                      <td>
                        {reservation.status === 'confirmed' && (
                          <button
                            className="btn btn-danger"
                            onClick={() => handleCancelReservation(reservation._id)}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
