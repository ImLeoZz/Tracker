const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

// MIDDLEWARESto read req.body
app.use(express.json());        // for JSON
app.use(express.urlencoded({ extended: true })); // form data

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

const myApp = require('./myApp');
app.use(myApp);

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})