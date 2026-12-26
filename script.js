
/* ==========================================
   TICKET HUB - SUPPORT TICKET SYSTEM
   ========================================== */

// 1. STORE TICKETS

let tickets = JSON.parse(localStorage.getItem("tickets")) || [
    {
        id: 1,
        subject: "Cannot access my account",
        description: "I am unable to log in to my account.",
        priority: "high",
        status: "in-progress",
        category: "Account",
        assignee: "Alice Johnson",
        created_by: "John Smith",
        created_at: new Date().toLocaleString()
    },
    {
        id: 2,
        subject: "Request for dark mode",
        description: "I would like to use dark mode on the website.",
        priority: "low",
        status: "new",
        category: "Feature",
        assignee: "Unassigned",
        created_by: "Sarah Johnson",
        created_at: new Date().toLocaleString()
    }
];


// 2. STORE AGENTS

let agents = [
    {
        id: 1,
        name: "Alice Johnson",
        email: "alice@company.com",
        department: "Technical Support"
    },
    {
        id: 2,
        name: "Bob Williams",
        email: "bob@company.com",
        department: "Customer Service"
    },
    {
        id: 3,
        name: "David Smith",
        email: "david@company.com",
        department: "IT Support"
    }
];


// 3. SAVE TICKETS

function saveTickets() {
    localStorage.setItem("tickets", JSON.stringify(tickets));
}


// 4. DISPLAY DASHBOARD

function displayDashboard() {

    let total = tickets.length;

    let open = tickets.filter(ticket =>
        ticket.status !== "resolved" &&
        ticket.status !== "closed"
    ).length;

    let resolved = tickets.filter(ticket =>
        ticket.status === "resolved"
    ).length;

    let high = tickets.filter(ticket =>
        ticket.priority === "high" ||
        ticket.priority === "critical"
    ).length;

    document.getElementById("totalTickets").textContent = total;
    document.getElementById("openTickets").textContent = open;
    document.getElementById("resolvedTickets").textContent = resolved;
    document.getElementById("highPriority").textContent = high;

    // Recent tickets

    let recent = document.getElementById("recentTickets");

    recent.innerHTML = tickets.slice(-3).reverse().map(ticket => `
        <div class="ticket-card">
            <h3>${escapeHTML(ticket.subject)}</h3>
            <p>Priority: ${ticket.priority}</p>
            <p>Status: ${ticket.status}</p>
            <button onclick="viewTicket(${ticket.id})">
                View Details
            </button>
        </div>
    `).join("");
}


// 5. DISPLAY ALL TICKETS

function displayTickets() {

    let search = document.getElementById("searchTicket").value.toLowerCase();
    let status = document.getElementById("statusFilter").value;
    let priority = document.getElementById("priorityFilter").value;

    let filteredTickets = tickets.filter(ticket => {

        let matchSearch =
            ticket.subject.toLowerCase().includes(search) ||
            ticket.created_by.toLowerCase().includes(search);

        let matchStatus =
            status === "all" || ticket.status === status;

        let matchPriority =
            priority === "all" || ticket.priority === priority;

        return matchSearch && matchStatus && matchPriority;
    });

    let list = document.getElementById("ticketList");

    if (filteredTickets.length === 0) {
        list.innerHTML = "<p>No tickets found.</p>";
        return;
    }

    list.innerHTML = filteredTickets.map(ticket => `

        <div class="ticket-card">

            <h3>#${ticket.id} - ${escapeHTML(ticket.subject)}</h3>

            <p>Customer: ${escapeHTML(ticket.created_by)}</p>

            <p>Category: ${escapeHTML(ticket.category)}</p>

            <p>Priority: ${ticket.priority}</p>

            <p>Status: ${ticket.status}</p>

            <p>Assigned To: ${escapeHTML(ticket.assignee)}</p>

            <button onclick="viewTicket(${ticket.id})">
                View
            </button>

            <button onclick="editTicket(${ticket.id})">
                Edit
            </button>

            <button onclick="deleteTicket(${ticket.id})">
                Delete
            </button>

        </div>

    `).join("");
}


// 6. CREATE NEW TICKET

document.getElementById("ticketForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let newTicket = {

        id: tickets.length
            ? Math.max(...tickets.map(ticket => ticket.id)) + 1
            : 1,

        subject: document.getElementById("subject").value,

        description: document.getElementById("description").value,

        priority: document.getElementById("priority").value,

        status: "new",

        category: document.getElementById("category").value,

        assignee: "Unassigned",

        created_by: document.getElementById("createdBy").value,

        created_at: new Date().toLocaleString()

    };

    tickets.push(newTicket);

    saveTickets();

    displayAll();

    this.reset();

    alert("Ticket created successfully!");
});


// 7. VIEW TICKET DETAILS

function viewTicket(id) {

    let ticket = tickets.find(ticket => ticket.id === id);

    if (!ticket) return;

    document.getElementById("ticketDetails").innerHTML = `

        <div class="ticket-card">

            <h2>Ticket #${ticket.id}</h2>

            <h3>${escapeHTML(ticket.subject)}</h3>

            <p><strong>Description:</strong>
            ${escapeHTML(ticket.description)}</p>

            <p><strong>Customer:</strong>
            ${escapeHTML(ticket.created_by)}</p>

            <p><strong>Category:</strong>
            ${escapeHTML(ticket.category)}</p>

            <p><strong>Priority:</strong> ${ticket.priority}</p>

            <p><strong>Status:</strong> ${ticket.status}</p>

            <p><strong>Assigned Agent:</strong>
            ${escapeHTML(ticket.assignee)}</p>

            <p><strong>Created At:</strong>
            ${escapeHTML(ticket.created_at)}</p>

            <label>Update Status</label>

            <select id="detailStatus">
                <option value="new" ${ticket.status === "new" ? "selected" : ""}>New</option>
                <option value="in-progress" ${ticket.status === "in-progress" ? "selected" : ""}>In Progress</option>
                <option value="on-hold" ${ticket.status === "on-hold" ? "selected" : ""}>On Hold</option>
                <option value="resolved" ${ticket.status === "resolved" ? "selected" : ""}>Resolved</option>
                <option value="closed" ${ticket.status === "closed" ? "selected" : ""}>Closed</option>
            </select>

            <label>Assign Agent</label>

            <select id="detailAgent">
                <option value="Unassigned">Unassigned</option>
                ${agents.map(agent => `
                    <option value="${agent.name}"
                    ${ticket.assignee === agent.name ? "selected" : ""}>
                    ${agent.name}
                    </option>
                `).join("")}
            </select>

            <button onclick="updateTicket(${ticket.id})">
                Save Changes
            </button>

        </div>
    `;

    document.getElementById("ticket-details").scrollIntoView({
        behavior: "smooth"
    });
}


// 8. UPDATE STATUS AND ASSIGNMENT

function updateTicket(id) {

    let ticket = tickets.find(ticket => ticket.id === id);

    if (!ticket) return;

    ticket.status = document.getElementById("detailStatus").value;

    ticket.assignee = document.getElementById("detailAgent").value;

    saveTickets();

    displayAll();

    viewTicket(id);

    alert("Ticket updated successfully!");
}


// 9. EDIT TICKET

function editTicket(id) {

    let ticket = tickets.find(ticket => ticket.id === id);

    if (!ticket) return;

    let subject = prompt("Enter new ticket subject:", ticket.subject);

    if (subject === null) return;

    if (!subject.trim()) {
        alert("Subject cannot be empty.");
        return;
    }

    ticket.subject = subject.trim();

    saveTickets();

    displayAll();

    alert("Ticket edited successfully!");
}


// 10. DELETE TICKET

function deleteTicket(id) {

    if (!confirm("Are you sure you want to delete this ticket?")) {
        return;
    }

    tickets = tickets.filter(ticket => ticket.id !== id);

    saveTickets();

    displayAll();

    document.getElementById("ticketDetails").innerHTML =
        "<p>Select a ticket from the ticket list to view details.</p>";

    alert("Ticket deleted successfully!");
}


// 11. DISPLAY AGENTS

function displayAgents() {

    let agentList = document.getElementById("agentList");

    agentList.innerHTML = agents.map(agent => {

        let workload = tickets.filter(ticket =>
            ticket.assignee === agent.name &&
            ticket.status !== "resolved" &&
            ticket.status !== "closed"
        ).length;

        return `
            <div class="agent-card">

                <h3>${agent.name}</h3>

                <p>Email: ${agent.email}</p>

                <p>Department: ${agent.department}</p>

                <p>Active Tickets: ${workload}</p>

            </div>
        `;

    }).join("");
}


// 12. UPDATE REPORTS

function displayReports() {

    document.getElementById("reportTotal").textContent =
        tickets.length;

    document.getElementById("reportResolved").textContent =
        tickets.filter(ticket =>
            ticket.status === "resolved"
        ).length;

    document.getElementById("reportPending").textContent =
        tickets.filter(ticket =>
            ticket.status !== "resolved" &&
            ticket.status !== "closed"
        ).length;
}


// 13. SEARCH AND FILTER EVENTS

document.getElementById("searchTicket").addEventListener(
    "input", displayTickets
);

document.getElementById("statusFilter").addEventListener(
    "change", displayTickets
);

document.getElementById("priorityFilter").addEventListener(
    "change", displayTickets
);


// 14. ESCAPE USER-ENTERED TEXT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}


// 15. DISPLAY ALL SECTIONS

function displayAll() {

    displayDashboard();

    displayTickets();

    displayAgents();

    displayReports();
}


// 16. INITIALIZE WEBSITE

displayAll();
