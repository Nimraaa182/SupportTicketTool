
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

// Ticket Schema
const ticketSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Technical', 'Account', 'Billing', 'General']
    },
    priority: {
        type: String,
        required: true,
        enum: ['Low', 'Medium', 'High']
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved'],
        default: 'Open'
    }
}, { timestamps: true })

const Ticket = mongoose.model('Ticket', ticketSchema)

// Format ticket response
function formatTicket(ticket) {
    const data = ticket.toObject ? ticket.toObject() : ticket

    return {
        ...data,
        id: `TKT-${data._id}`,
        title: data.subject
    }
}

// Convert input values into accepted format
function normalize(value) {
    if (typeof value !== 'string') return value

    const values = {
        'TECHNICAL': 'Technical',
        'ACCOUNT': 'Account',
        'BILLING': 'Billing',
        'GENERAL': 'General',
        'LOW': 'Low',
        'MEDIUM': 'Medium',
        'HIGH': 'High',
        'OPEN': 'Open',
        'IN PROGRESS': 'In Progress',
        'RESOLVED': 'Resolved'
    }

    return values[value.trim().toUpperCase()] || value.trim()
}

// Home route
app.get('/', (req, res) => {
    res.send('Support Ticketing Tool Backend is Running!')
})

// GET all tickets
app.get('/api/tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ createdAt: -1 })

        res.status(200).json(tickets.map(formatTicket))

    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error fetching tickets' })
    }
})

// GET ticket by ID
app.get('/api/tickets/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid ticket ID' })
        }

        const ticket = await Ticket.findById(req.params.id)

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' })
        }

        res.status(200).json(formatTicket(ticket))

    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error fetching ticket' })
    }
})

// CREATE ticket
app.post('/api/tickets', async (req, res) => {
    try {
        const {
            title,
            subject,
            description,
            category,
            priority
        } = req.body

        const ticketSubject = title || subject

        if (
            typeof ticketSubject !== 'string' ||
            !ticketSubject.trim() ||
            typeof description !== 'string' ||
            !description.trim() ||
            !category ||
            !priority
        ) {
            return res.status(400).json({
                message: 'Title, description, category and priority are required'
            })
        }

        const newTicket = new Ticket({
            subject: ticketSubject.trim(),
            description: description.trim(),
            category: normalize(category),
            priority: normalize(priority)
        })

        const savedTicket = await newTicket.save()

        res.status(201).json({
            message: 'Ticket created successfully',
            ticket: formatTicket(savedTicket)
        })

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            })
        }

        console.log(error)
        res.status(500).json({ message: 'Error creating ticket' })
    }
})

// UPDATE ticket
app.put('/api/tickets/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid ticket ID' })
        }

        const updates = {}
        const body = req.body

        if (body.title !== undefined || body.subject !== undefined) {
            updates.subject = body.title || body.subject
        }

        if (body.description !== undefined) {
            updates.description = body.description
        }

        if (body.category !== undefined) {
            updates.category = normalize(body.category)
        }

        if (body.priority !== undefined) {
            updates.priority = normalize(body.priority)
        }

        if (body.status !== undefined) {
            updates.status = normalize(body.status)
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'Please provide at least one field to update'
            })
        }

        for (const field of ['subject', 'description']) {
            if (
                updates[field] !== undefined &&
                (typeof updates[field] !== 'string' || !updates[field].trim())
            ) {
                return res.status(400).json({
                    message: `${field} cannot be empty`
                })
            }
        }

        const updatedTicket = await Ticket.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )

        if (!updatedTicket) {
            return res.status(404).json({ message: 'Ticket not found' })
        }

        res.status(200).json({
            message: 'Ticket updated successfully',
            ticket: formatTicket(updatedTicket)
        })

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message })
        }

        console.log(error)
        res.status(500).json({ message: 'Error updating ticket' })
    }
})

// DELETE ticket
app.delete('/api/tickets/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid ticket ID' })
        }

        const deletedTicket = await Ticket.findByIdAndDelete(req.params.id)

        if (!deletedTicket) {
            return res.status(404).json({ message: 'Ticket not found' })
        }

        res.status(200).json({
            message: 'Ticket deleted successfully'
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error deleting ticket' })
    }
})

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!')

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`)
        })
    })
    .catch(error => {
        console.log('MongoDB Connection Error:', error.message)
    })
