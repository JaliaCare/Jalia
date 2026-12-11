
const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({ message: "Jalia Care+ API is running" });
});

// Patient submits a care request
app.post("/api/care-requests", (req, res) => {
    try {
        const {
            patientName,
            condition,
            diagnoses,
            details,
            county,
            schedule
        } = req.body;

        if (!patientName || !condition) {
            return res.status(400).json({
                message: "Patient name and condition are required"
            });
        }

        const insert = db.prepare(`
            INSERT INTO care_requests
            (patient_name, condition, diagnoses, details, county, schedule)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const result = insert.run(
            patientName,
            condition,
            diagnoses || "",
            details || "",
            county || "",
            schedule || ""
        );

        res.status(201).json({
            message: "Care request submitted successfully",
            requestId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Care request error:", error);
        res.status(500).json({ message: "Could not submit care request" });
    }
});

// Nurse retrieves submitted care requests
app.get("/api/care-requests", (req, res) => {
    try {
        const requests = db.prepare(`
            SELECT * FROM care_requests
            ORDER BY created_at DESC
        `).all();

        res.json(requests);
    } catch (error) {
        console.error("Fetching requests error:", error);
        res.status(500).json({ message: "Could not retrieve care requests" });
    }
});

// Update request status
app.patch("/api/care-requests/:id/status", (req, res) => {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Accepted", "In Progress", "Completed", "Rejected"];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    const result = db.prepare(`
        UPDATE care_requests
        SET status = ?
        WHERE id = ?
    `).run(status, req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({ message: "Request not found" });
    }

    res.json({ message: "Request status updated successfully" });
});

app.listen(PORT, () => {
    console.log(`Jalia Care+ API running at http://localhost:${PORT}`);
});
