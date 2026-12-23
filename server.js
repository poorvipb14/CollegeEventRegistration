const express = require('express');
const mysql = require('mysql2');

const app = express();

app.use(express.json());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// DATABASE CONNECTION
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'college_event_db'
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err);
    } else {
        console.log('Connected to MySQL database!');
    }
});

// EVENT MANAGEMENT

app.get('/events', (req, res) => {
    db.query('SELECT * FROM events', (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

app.post('/events', (req, res) => {
    const { event_name, event_date, venue } = req.body;

    db.query(
        'INSERT INTO events (event_name, event_date, venue) VALUES (?, ?, ?)',
        [event_name, event_date, venue],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Event added successfully!');
        }
    );
});

app.put('/events/:id', (req, res) => {
    const { event_name, event_date, venue } = req.body;

    db.query(
        'UPDATE events SET event_name=?, event_date=?, venue=? WHERE event_id=?',
        [event_name, event_date, venue, req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Event updated successfully!');
        }
    );
});

app.delete('/events/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM registrations WHERE event_id=?', [id], (err) => {
        if (err) return res.status(500).send(err.message);

        db.query('DELETE FROM events WHERE event_id=?', [id], (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Event deleted successfully!');
        });
    });
});

// STUDENT MANAGEMENT

app.post('/students', (req, res) => {
    const { student_name, department } = req.body;

    db.query(
        'INSERT INTO students (student_name, department) VALUES (?, ?)',
        [student_name, department],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Student added successfully!');
        }
    );
});

app.get('/students', (req, res) => {
    db.query('SELECT * FROM students', (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

app.put('/students/:id', (req, res) => {
    const { student_name, department } = req.body;

    db.query(
        'UPDATE students SET student_name=?, department=? WHERE student_id=?',
        [student_name, department, req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Student updated successfully!');
        }
    );
});

app.delete('/students/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM registrations WHERE student_id=?', [id], (err) => {
        if (err) return res.status(500).send(err.message);

        db.query('DELETE FROM students WHERE student_id=?', [id], (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Student deleted successfully!');
        });
    });
});

// EVENT REGISTRATION

app.post('/registrations', (req, res) => {
    const { student_id, event_id } = req.body;

    db.query(
        'INSERT INTO registrations (student_id, event_id) VALUES (?, ?)',
        [student_id, event_id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Registration successful!');
        }
    );
});

app.get('/registrations', (req, res) => {
    const sql = `
        SELECT
            registrations.registration_id,
            students.student_name,
            events.event_name
        FROM registrations
        JOIN students
        ON registrations.student_id = students.student_id
        JOIN events
        ON registrations.event_id = events.event_id
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

app.delete('/registrations/:id', (req, res) => {
    db.query(
        'DELETE FROM registrations WHERE registration_id=?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.send('Registration cancelled successfully!');
        }
    );
});

// START SERVER

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
