const express = require('express');
const { body, validationResult } = require('express-validator');
const Table = require('../models/Table');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all tables (Public)
router.get('/', async (req, res, next) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.json({ tables });
  } catch (error) {
    next(error);
  }
});

// Get available tables for a specific date and time slot
router.get('/available', async (req, res, next) => {
  try {
    const { date, timeSlot, numberOfGuests } = req.query;

    if (!date || !timeSlot) {
      return res.status(400).json({ message: 'Date and time slot are required' });
    }

    const Reservation = require('../models/Reservation');

    // Get all tables
    const tables = await Table.find().sort({ tableNumber: 1 });

    // Get reservations for the given date and time slot
    const reservations = await Reservation.find({
      date: new Date(date),
      timeSlot: timeSlot,
      status: 'confirmed'
    });

    const reservedTableIds = reservations.map(r => r.table.toString());

    // Filter available tables
    let availableTables = tables.filter(table => 
      !reservedTableIds.includes(table._id.toString())
    );

    // Filter by capacity if numberOfGuests is provided
    if (numberOfGuests) {
      availableTables = availableTables.filter(table => 
        table.capacity >= parseInt(numberOfGuests)
      );
    }

    res.json({ availableTables });
  } catch (error) {
    next(error);
  }
});

// Create table (Admin only)
router.post('/', adminAuth, [
  body('tableNumber').isInt({ min: 1 }).withMessage('Table number must be a positive integer'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tableNumber, capacity } = req.body;

    const table = new Table({
      tableNumber,
      capacity
    });

    await table.save();

    res.status(201).json({
      message: 'Table created successfully',
      table
    });
  } catch (error) {
    next(error);
  }
});

// Update table (Admin only)
router.patch('/:id', adminAuth, async (req, res, next) => {
  try {
    const { tableNumber, capacity, isAvailable } = req.body;

    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    if (tableNumber !== undefined) table.tableNumber = tableNumber;
    if (capacity !== undefined) table.capacity = capacity;
    if (isAvailable !== undefined) table.isAvailable = isAvailable;

    await table.save();

    res.json({ message: 'Table updated successfully', table });
  } catch (error) {
    next(error);
  }
});

// Delete table (Admin only)
router.delete('/:id', adminAuth, async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Check if table has active reservations
    const Reservation = require('../models/Reservation');
    const activeReservations = await Reservation.countDocuments({
      table: req.params.id,
      status: 'confirmed'
    });

    if (activeReservations > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete table with active reservations' 
      });
    }

    await Table.findByIdAndDelete(req.params.id);

    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
