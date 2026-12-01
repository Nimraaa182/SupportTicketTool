
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'https://supporttickettool.onrender.com/api/tickets'

function App() {
  const [tickets, setTickets] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Technical')
  const [priority, setPriority] = useState('Medium')

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function formatTicket(ticket) {
    return {
      ...ticket,
      id: `TKT-${ticket._id}`
    }
  }

  // GET all tickets
  async function fetchTickets() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch tickets')
      }

      const data = await response.json()
      setTickets(data.map(formatTicket))

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [])

  // POST - Create ticket
  async function createTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: subject,
          description,
          category,
          priority
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create ticket')
      }

      setTickets(current => [
        formatTicket(data.ticket),
        ...current
      ])

      setSubject('')
      setDescription('')
      setCategory('Technical')
      setPriority('Medium')
      setShowForm(false)
      setSuccess('Ticket created successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // GET - View individual ticket details
  async function viewTicket(ticketId) {
    setDetailsLoading(true)
    setSelectedTicket(null)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/${ticketId}`)

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load ticket details')
      }

      setSelectedTicket(formatTicket(data))

    } catch (err) {
      setError(err.message)
    } finally {
      setDetailsLoading(false)
    }
  }

  // PUT - Update status or priority
  async function updateTicket(ticketId, field, value) {
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/${ticketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          [field]: value
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update ticket')
      }

      const updatedTicket = formatTicket(data.ticket)

      setTickets(current =>
        current.map(ticket =>
          ticket._id === ticketId ? updatedTicket : ticket
        )
      )

      setSelectedTicket(current =>
        current?._id === ticketId ? updatedTicket : current
      )

      setSuccess(`${field === 'status' ? 'Status' : 'Priority'} updated successfully!`)

    } catch (err) {
      setError(err.message)
    }
  }

  // DELETE - Delete ticket
  async function deleteTicket(ticketId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this ticket?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/${ticketId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete ticket')
      }

      setTickets(current =>
        current.filter(ticket => ticket._id !== ticketId)
      )

      if (selectedTicket?._id === ticketId) {
        setSelectedTicket(null)
      }

      setSuccess('Ticket deleted successfully!')

    } catch (err) {
      setError(err.message)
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
            type="button"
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

          <button type="button" className="profile-button">N</button>
        </header>

        {/* API Messages */}
        {error && (
          <div className="error-message">
            {error}
            <button type="button" onClick={() => setError('')}>✕</button>
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
            <button type="button" onClick={() => setSuccess('')}>✕</button>
          </div>
        )}

        {/* Dashboard Statistics */}
        <section className="dashboard-section" id="dashboard">

          <div className="section-heading">
            <div>
              <h2>Overview</h2>
              <p>Here's what's happening with your tickets.</p>
            </div>

            <button
              type="button"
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
              <h2>{tickets.filter(t => t.status === 'Open').length}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">↻</div>
              <p>In Progress</p>
              <h2>{tickets.filter(t => t.status === 'In Progress').length}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">✓</div>
              <p>Resolved</p>
              <h2>{tickets.filter(t => t.status === 'Resolved').length}</h2>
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
                type="button"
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

                <button
                  type="submit"
                  className="create-button"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Submit Ticket'}
                </button>
              </div>

            </form>
          </section>
        )}

        {/* Ticket Details */}
        {detailsLoading && (
          <section className="ticket-form-section">
            Loading ticket details...
          </section>
        )}

        {selectedTicket && (
          <section className="ticket-form-section details-section">

            <div className="form-heading">
              <div>
                <h2>Ticket Details</h2>
                <p>{selectedTicket.id}</p>
              </div>

              <button
                type="button"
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

              <label><strong>Priority:</strong></label>
              <select
                value={selectedTicket.priority}
                onChange={event =>
                  updateTicket(selectedTicket._id, 'priority', event.target.value)
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label><strong>Status:</strong></label>
              <select
                value={selectedTicket.status}
                onChange={event =>
                  updateTicket(selectedTicket._id, 'status', event.target.value)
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

                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      Loading tickets...
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredTickets.map(ticket => (
                      <tr key={ticket._id}>

                        <td className="ticket-id">{ticket.id}</td>
                        <td>{ticket.subject}</td>
                        <td>{ticket.category}</td>

                        <td>
                          <select
                            value={ticket.priority}
                            onChange={event =>
                              updateTicket(ticket._id, 'priority', event.target.value)
                            }
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </td>

                        <td>
                          <select
                            value={ticket.status}
                            onChange={event =>
                              updateTicket(ticket._id, 'status', event.target.value)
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
                            type="button"
                            className="view-button"
                            onClick={() => viewTicket(ticket._id)}
                          >
                            View
                          </button>

                          <button
                            type="button"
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
                  </>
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

