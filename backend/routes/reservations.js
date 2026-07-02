const express = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Helper function to check table availability
const checkTableAvailability = async (tableId, date, timeSlot, excludeReservationId = null) => {
  const query = {
    table: tableId,
    date: new Date(date),
    timeSlot: timeSlot,
    status: 'confirmed'
  };

  if (excludeReservationId) {
    query._id = { $ne: excludeReservationId };
  }

  const existingReservation = await Reservation.findOne(query);
  return !existingReservation;
};

// Create reservation (Customer only)
router.post('/', auth, [
  body('tableId').notEmpty().withMessage('Table ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('timeSlot').isIn(['10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00', '18:00-20:00', '20:00-22:00']).withMessage('Invalid time slot'),
  body('numberOfGuests').isInt({ min: 1 }).withMessage('Number of guests must be at least 1')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tableId, date, timeSlot, numberOfGuests } = req.body;

    // Get table details
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Check if table capacity is sufficient
    if (table.capacity < numberOfGuests) {
      return res.status(400).json({ 
        message: `Table capacity is ${table.capacity}, but you requested ${numberOfGuests} guests` 
      });
    }

    // Check for availability conflicts
    const isAvailable = await checkTableAvailability(tableId, date, timeSlot);
    if (!isAvailable) {
      return res.status(409).json({ 
        message: 'Table is already reserved for this date and time slot' 
      });
    }

    const reservation = new Reservation({
      user: req.user._id,
      table: tableId,
      date: new Date(date),
      timeSlot,
      numberOfGuests
    });

    await reservation.save();
    await reservation.populate('table');

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation
    });
  } catch (error) {
    next(error);
  }
});

// Get user's own reservations (Customer)
router.get('/my-reservations', auth, async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ 
      user: req.user._id,
      status: 'confirmed'
    })
    .populate('table')
    .sort({ date: 1, timeSlot: 1 });

    res.json({ reservations });
  } catch (error) {
    next(error);
  }
});

// Cancel own reservation (Customer)
router.patch('/:id/cancel', auth, async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({ message: 'Reservation cancelled successfully', reservation });
  } catch (error) {
    next(error);
  }
});

// Get all reservations (Admin only)
router.get('/all', adminAuth, async (req, res, next) => {
  try {
    const { date } = req.query;
    
    let query = {};
    if (date) {
      query.date = new Date(date);
    }

    const reservations = await Reservation.find(query)
      .populate('table')
      .populate('user', 'username email')
      .sort({ date: 1, timeSlot: 1 });

    res.json({ reservations });
  } catch (error) {
    next(error);
  }
});

// Update any reservation (Admin only)
router.patch('/:id', adminAuth, async (req, res, next) => {
  try {
    const { tableId, date, timeSlot, numberOfGuests, status } = req.body;

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // If updating table, date, or timeSlot, check for conflicts
    if (tableId || date || timeSlot) {
      const newTableId = tableId || reservation.table;
      const newDate = date || reservation.date;
      const newTimeSlot = timeSlot || reservation.timeSlot;

      // Check table capacity if number of guests is being updated
      if (numberOfGuests) {
        const table = await Table.findById(newTableId);
        if (table.capacity < numberOfGuests) {
          return res.status(400).json({ 
            message: `Table capacity is ${table.capacity}, but you requested ${numberOfGuests} guests` 
          });
        }
      }

      const isAvailable = await checkTableAvailability(
        newTableId, 
        newDate, 
        newTimeSlot, 
        reservation._id
      );

      if (!isAvailable) {
        return res.status(409).json({ 
          message: 'Table is already reserved for this date and time slot' 
        });
      }

      if (tableId) reservation.table = tableId;
      if (date) reservation.date = new Date(date);
      if (timeSlot) reservation.timeSlot = newTimeSlot;
    }

    if (numberOfGuests) reservation.numberOfGuests = numberOfGuests;
    if (status) reservation.status = status;

    await reservation.save();
    await reservation.populate('table');
    await reservation.populate('user', 'username email');

    res.json({ message: 'Reservation updated successfully', reservation });
  } catch (error) {
    next(error);
  }
});

// Cancel any reservation (Admin only)
router.patch('/:id/cancel-admin', adminAuth, async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({ message: 'Reservation cancelled successfully', reservation });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
