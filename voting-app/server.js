 const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

mongoose.connect('mongodb://127.0.0.1:27017/votingDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error(err));

const UserSchema = new mongoose.Schema({
    fullName: String,
    email: { type: String, unique: true },
    phone: String,
    dob: String,
    age: Number
});
const User = mongoose.model('User', UserSchema);

function calculateAge(dob) {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

app.get('/', (req, res) => {
    res.render('details');
});

app.post('/details', async (req, res) => {
    const { fullName, email, phone, dob } = req.body;
    const age = calculateAge(dob);

    if (age < 18) {
        return res.send("You must be at least 18 years old to register for voting.");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.send("You have already registered for voting.");
    }

    const newUser = new User({ fullName, email, phone, dob, age });
    await newUser.save();

    res.render('success', { name: fullName, age: age });
});

app.listen(3000, () => {
    console.log(" Server running on http://localhost:3000");
});
