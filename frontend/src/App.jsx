
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tickets, setTickets] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Technical')
  const [priority, setPriority] = useState('Medium')

  // Fetch tickets
  useEffect(() => {
    fetch('http://localhost:5000/api/tickets')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch tickets')
        }
        return response.json()
      })
      .then(data => {
        const formattedTickets = data.map(ticket => ({
          ...ticket,
          id: `TKT-${ticket._id}`
        }))
        setTickets(formattedTickets)
      })
      .catch(error => console.log(error))
  }, [])

  // Create ticket
  async function createTicket(event) {
    event.preventDefault()

    const newTicket = {
      subject,
      description,
      category,
      priority
    }

    try {
      const response = await fetch('http://localhost:5000/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newTicket)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create ticket')
      }

      const createdTicket = {
        ...data.ticket,
        id: `TKT-${data.ticket._id}`
      }

      setTickets(currentTickets => [
        ...currentTickets,
        createdTicket
      ])

      setSubject('')
      setDescription('')
      setCategory('Technical')
      setPriority('Medium')
      setShowForm(false)

      alert('Your support ticket has been created!')

    } catch (error) {
      console.log(error)
      alert(error.message)
    }
  }

  // Update ticket status
  async function updateTicketStatus(ticketId, newStatus) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: newStatus })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update ticket')
      }

      setTickets(currentTickets =>
        currentTickets.map(ticket =>
          ticket._id === ticketId
            ? { ...ticket, status: newStatus }
            : ticket
        )
      )

      setSelectedTicket(currentTicket =>
        currentTicket?._id === ticketId
          ? { ...currentTicket, status: newStatus }
          : currentTicket
      )

    } catch (error) {
      console.log(error)
      alert('Could not update ticket status')
    }
  }

  // Delete ticket
  async function deleteTicket(ticketId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this ticket?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `http://localhost:5000/api/tickets/${ticketId}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete ticket')
      }

      setTickets(currentTickets =>
        currentTickets.filter(ticket => ticket._id !== ticketId)
      )

      setSelectedTicket(currentTicket =>
        currentTicket?._id === ticketId ? null : currentTicket
      )

      alert('Ticket deleted successfully!')

    } catch (error) {
      console.log(error)
      alert('Could not delete ticket')
    }
  }

  // Search tickets
  const filteredTickets = tickets.filter(ticket =>
    ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
    ticket.id.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="brand">
          HelpDesk<span>Pro.</span>
        </h2>

        <p className="menu-title">MENU</p>

        <nav>
          <a className="nav-link active" href="#dashboard">
            ▦ Dashboard
          </a>

          <a className="nav-link" href="#tickets">
            ▤ All Tickets
          </a>

          <button
            className="nav-link nav-button"
            onClick={() => setShowForm(true)}
          >
            ＋ Create Ticket
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">N</div>
          <div>
            <strong>Support User</strong>
            <p>Standard Account</p>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="welcome">Welcome back!</p>
            <h1>Support Dashboard</h1>
          </div>

          <button className="profile-button">N</button>
        </header>

        {/* Dashboard Statistics */}
        <section className="dashboard-section" id="dashboard">

          <div className="section-heading">
            <div>
              <h2>Overview</h2>
              <p>Here's what's happening with your tickets.</p>
            </div>

            <button
              className="create-button"
              onClick={() => setShowForm(true)}
            >
              + Create Ticket
            </button>
          </div>

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon blue">▤</div>
              <p>Total Tickets</p>
              <h2>{tickets.length}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">◷</div>
              <p>Open Tickets</p>
              <h2>
                {tickets.filter(t => t.status === 'Open').length}
              </h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">↻</div>
              <p>In Progress</p>
              <h2>
                {tickets.filter(t => t.status === 'In Progress').length}
              </h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">✓</div>
              <p>Resolved</p>
              <h2>
                {tickets.filter(t => t.status === 'Resolved').length}
              </h2>
            </div>

          </div>
        </section>

        {/* Create Ticket Form */}
        {showForm && (
          <section className="ticket-form-section">

            <div className="form-heading">
              <div>
                <h2>Create New Ticket</h2>
                <p>Describe your issue and submit a support request.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createTicket}>

              <label>Ticket Subject</label>
              <input
                type="text"
                placeholder="Enter your issue"
                value={subject}
                onChange={event => setSubject(event.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Explain your issue in detail..."
                value={description}
                onChange={event => setDescription(event.target.value)}
                required
              />

              <div className="form-row">

                <div>
                  <label>Category</label>
                  <select
                    value={category}
                    onChange={event => setCategory(event.target.value)}
                  >
                    <option>Technical</option>
                    <option>Account</option>
                    <option>Billing</option>
                    <option>General</option>
                  </select>
                </div>

                <div>
                  <label>Priority</label>
                  <select
                    value={priority}
                    onChange={event => setPriority(event.target.value)}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

              </div>

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="create-button">
                  Submit Ticket
                </button>

              </div>
            </form>
          </section>
        )}

        {/* Ticket Details */}
        {selectedTicket && (
          <section className="ticket-form-section details-section">
            <div className="form-heading">
              <div>
                <h2>Ticket Details</h2>
                <p>{selectedTicket.id}</p>
              </div>

              <button
                className="close-button"
                onClick={() => setSelectedTicket(null)}
              >
                ✕
              </button>
            </div>

            <div className="ticket-details">
              <p><strong>Subject:</strong> {selectedTicket.subject}</p>
              <p><strong>Description:</strong></p>
              <p>{selectedTicket.description || 'No description provided.'}</p>
              <p><strong>Category:</strong> {selectedTicket.category}</p>
              <p><strong>Priority:</strong> {selectedTicket.priority}</p>

              <label><strong>Status:</strong></label>
              <select
                value={selectedTicket.status}
                onChange={event =>
                  updateTicketStatus(selectedTicket._id, event.target.value)
                }
                className={`status ${selectedTicket.status.toLowerCase().replace(' ', '-')}`}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </section>
        )}

        {/* Tickets Table */}
        <section className="tickets-section" id="tickets">

          <div className="tickets-heading">
            <div>
              <h2>Recent Tickets</h2>
              <p>Manage and track your support requests.</p>
            </div>

            <input
              type="text"
              placeholder="Search tickets..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="table-container">
            <table>

              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map(ticket => (
                  <tr key={ticket._id}>
                    <td className="ticket-id">{ticket.id}</td>
                    <td>{ticket.subject}</td>
                    <td>{ticket.category}</td>

                    <td>
                      <span className={`priority ${ticket.priority.toLowerCase()}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        value={ticket.status}
                        onChange={event =>
                          updateTicketStatus(ticket._id, event.target.value)
                        }
                        className={`status ${ticket.status.toLowerCase().replace(' ', '-')}`}
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td className="action-buttons">
                      <button
                        className="view-button"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        View
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => deleteTicket(ticket._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      No matching tickets found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </section>

      </main>
    </div>
  )
}

export default App
