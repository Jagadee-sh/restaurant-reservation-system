import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('reservations');
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const [filterDate, setFilterDate] = useState('');
  const [editingReservation, setEditingReservation] = useState(null);

  const [editFormData, setEditFormData] = useState({
    date: '',
    timeSlot: '12:00-14:00',
    numberOfGuests: 2,
    status: 'confirmed'
  });

  const [newTable, setNewTable] = useState({
    tableNumber: '',
    capacity: ''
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

  const fetchReservations = async (dateFilter = null) => {
    try {
      const url = dateFilter 
        ? `${process.env.REACT_APP_API_URL}/reservations/all?date=${dateFilter}`
        : `${process.env.REACT_APP_API_URL}/reservations/all`;
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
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

  const handleDateFilter = () => {
    fetchReservations(filterDate);
  };

  const handleEditReservation = (reservation) => {
    setEditingReservation(reservation);
    setEditFormData({
      date: reservation.date.split('T')[0],
      timeSlot: reservation.timeSlot,
      numberOfGuests: reservation.numberOfGuests,
      status: reservation.status
    });
  };

  const handleUpdateReservation = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.patch(
        `${process.env.REACT_APP_API_URL}/reservations/${editingReservation._id}`,
        editFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Reservation updated successfully!' });
      setEditingReservation(null);
      fetchReservations(filterDate);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update reservation' 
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
        `${process.env.REACT_APP_API_URL}/reservations/${reservationId}/cancel-admin`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Reservation cancelled successfully!' });
      fetchReservations(filterDate);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to cancel reservation' });
    }
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL}/tables`,
        newTable,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Table created successfully!' });
      setNewTable({ tableNumber: '', capacity: '' });
      fetchTables();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to create table' 
      });
    }
    setLoading(false);
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Are you sure you want to delete this table?')) {
      return;
    }

    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/tables/${tableId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Table deleted successfully!' });
      fetchTables();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to delete table' });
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
        <h1>Restaurant Reservation System - Admin</h1>
        <div>
          <span style={{ marginRight: '20px' }}>
            Welcome, {user?.username} <span className="badge admin-badge">Admin</span>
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
            className={`tab ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => setActiveTab('reservations')}
          >
            Reservations
          </div>
          <div 
            className={`tab ${activeTab === 'tables' ? 'active' : ''}`}
            onClick={() => setActiveTab('tables')}
          >
            Manage Tables
          </div>
        </div>

        {activeTab === 'reservations' && (
          <div className="card">
            <h2>All Reservations</h2>
            
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <button className="btn btn-primary" onClick={handleDateFilter}>
                Filter by Date
              </button>
              <button className="btn btn-primary" onClick={() => {
                setFilterDate('');
                fetchReservations();
              }}>
                Clear Filter
              </button>
            </div>

            {editingReservation && (
              <div className="card" style={{ marginBottom: '20px', border: '2px solid #3498db' }}>
                <h3>Edit Reservation</h3>
                <form onSubmit={handleUpdateReservation}>
                  <div className="form-group">
                    <label>Date:</label>
                    <input
                      type="date"
                      value={editFormData.date}
                      onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Time Slot:</label>
                    <select
                      value={editFormData.timeSlot}
                      onChange={(e) => setEditFormData({ ...editFormData, timeSlot: e.target.value })}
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
                      value={editFormData.numberOfGuests}
                      onChange={(e) => setEditFormData({ ...editFormData, numberOfGuests: parseInt(e.target.value) })}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Status:</label>
                    <select
                      value={editFormData.status}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                      required
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Reservation'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-danger" 
                    onClick={() => setEditingReservation(null)}
                    style={{ marginLeft: '10px' }}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}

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
                    <th>User</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map(reservation => (
                    <tr key={reservation._id}>
                      <td>{formatDate(reservation.date)}</td>
                      <td>{reservation.timeSlot}</td>
                      <td>Table {reservation.table?.tableNumber}</td>
                      <td>{reservation.numberOfGuests}</td>
                      <td>{reservation.user?.username}</td>
                      <td>
                        <span className={`badge badge-${reservation.status}`}>
                          {reservation.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleEditReservation(reservation)}
                          style={{ marginRight: '5px', padding: '5px 10px' }}
                        >
                          Edit
                        </button>
                        {reservation.status === 'confirmed' && (
                          <button
                            className="btn btn-danger"
                            onClick={() => handleCancelReservation(reservation._id)}
                            style={{ padding: '5px 10px' }}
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

        {activeTab === 'tables' && (
          <div className="card">
            <h2>Manage Tables</h2>
            
            <div className="card" style={{ marginBottom: '20px', border: '2px solid #3498db' }}>
              <h3>Add New Table</h3>
              <form onSubmit={handleCreateTable}>
                <div className="form-group">
                  <label>Table Number:</label>
                  <input
                    type="number"
                    value={newTable.tableNumber}
                    onChange={(e) => setNewTable({ ...newTable, tableNumber: parseInt(e.target.value) })}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Capacity:</label>
                  <input
                    type="number"
                    value={newTable.capacity}
                    onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                    min="1"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? 'Creating...' : 'Add Table'}
                </button>
              </form>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Table Number</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tables.map(table => (
                  <tr key={table._id}>
                    <td>{table.tableNumber}</td>
                    <td>{table.capacity} guests</td>
                    <td>
                      <span className={`badge ${table.isAvailable ? 'badge-confirmed' : 'badge-cancelled'}`}>
                        {table.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDeleteTable(table._id)}
                        style={{ padding: '5px 10px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
