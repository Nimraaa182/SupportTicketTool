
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
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    priority: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved'],
        default: 'Open'
    }
}, { timestamps: true })

const Ticket = mongoose.model('Ticket', ticketSchema)

// Home route
app.get('/', (req, res) => {
    res.send('Support Ticketing Tool Backend is Running!')
})

// GET all tickets
app.get('/api/tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ createdAt: -1 })
        res.json(tickets)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error fetching tickets' })
    }
})

// CREATE ticket
app.post('/api/tickets', async (req, res) => {
    try {
        const { subject, description, category, priority } = req.body

        if (!subject || !description || !category || !priority) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }

        const newTicket = new Ticket({
            subject,
            description,
            category,
            priority
        })

        const savedTicket = await newTicket.save()

        res.status(201).json({
            message: 'Ticket created successfully',
            ticket: {
                _id: savedTicket._id,
                id: `TKT-${savedTicket._id}`,
                subject: savedTicket.subject,
                description: savedTicket.description,
                category: savedTicket.category,
                priority: savedTicket.priority,
                status: savedTicket.status
            }
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error creating ticket' })
    }
})

// UPDATE ticket status
app.put('/api/tickets/:id', async (req, res) => {
    try {
        const { status } = req.body

        if (!['Open', 'In Progress', 'Resolved'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' })
        }

        const updatedTicket = await Ticket.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        )

        if (!updatedTicket) {
            return res.status(404).json({ message: 'Ticket not found' })
        }

        res.json({
            message: 'Ticket status updated successfully',
            ticket: updatedTicket
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Error updating ticket' })
    }
})

// DELETE ticket
app.delete('/api/tickets/:id', async (req, res) => {
    try {
        const deletedTicket = await Ticket.findByIdAndDelete(req.params.id)

        if (!deletedTicket) {
            return res.status(404).json({ message: 'Ticket not found' })
        }

        res.json({ message: 'Ticket deleted successfully' })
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
