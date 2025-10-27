const express = require('express');
const router = express.Router();

const users = {}; 

const DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
function parseDay(s, end = false) {
    if (!s) return null;
    if (!DATE_RX.test(s)) return null;
    return new Date(`${s}T${end ? '23:59:59.999' : '00:00:00'}`);
}

router.post('/api/users', (req, res) => {
    const username = req.body.username;
    const userId = Date.now().toString();

    users[userId] = {
        _id: userId,
        username,
        __v: 0,
        log: [],
        count: 0
    };

    return res.json({ _id: userId, username });
});

router.post('/api/users/:_id/exercises', (req, res) => {
    const userId = req.params._id;
    const user = users[userId];

    const description = req.body.description;
    const duration = Number(req.body.duration);

    let date;
    if (req.body.date) {
        const parsed = new Date(req.body.date);
        date = parsed;
    } else {
        date = new Date();
    }

    const exercise = {
        description,
        duration,
        date: date.toDateString()
    };

    user.log.push(exercise);
    user.count = (user.count || 0) + 1;

    return res.json({
        _id: user._id,
        username: user.username,
        date: exercise.date,
        duration: exercise.duration,
        description: exercise.description
    });
});

router.get('/api/users', (req, res) => {
    const list = Object.values(users).map(u => ({ _id: u._id, username: u.username }));
    res.json(list);
});

router.get('/api/users/:_id/logs', (req, res) => {
    const userId = req.params._id;
    const user = users[userId];

    const { from, to, limit } = req.query;
    const fromDate = parseDay(from);
    const toDate = parseDay(to, true);

    let max = null;
    if (limit !== undefined) {
        const n = Number(limit);
        const MAX_CAP = 1000;
        max = Math.min(n, MAX_CAP);
    }

    const filtered = (user.log || [])
        .map(e => ({ ...e, _date: new Date(e.date) }))
        .filter(e => !isNaN(e._date.getTime())
                    && (!fromDate || e._date >= fromDate)
                    && (!toDate   || e._date <= toDate))
        .sort((a, b) => a._date - b._date);

    const totalFiltered = filtered.length;       
    const sliced = (max === null) ? filtered : filtered.slice(0, max);

    const formatted = sliced.map(e => ({
        description: e.description,
        duration: e.duration,
        date: e._date.toDateString()
    }));

    return res.json({
        _id: user._id,
        username: user.username,
        count: totalFiltered,
        returned: formatted.length,
        log: formatted
    });
});

module.exports = router;