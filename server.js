const express = require('express');
const sequelize = require('./config/db.js');
require("dotenv").config();
require('./models');
const fileUpload = require('express-fileupload');
require('./models/user')
require('./models/booking.js');


const app = express();
app.use(express.json());
app.use(fileUpload());


const createDatabase = require('./createDatabase');

const startServer = async () => {
    try {
        await createDatabase();

        await sequelize.authenticate();
        console.log("Sequelize connected");

        await sequelize.sync({alter: true});
        console.log("model synced");

        const authRoutes = require('./routes/authRouters');
        const adminRoutes = require('./routes/adminRouters.js')
        const userRoutes = require('./routes/userRouters')

        app.use('/api/auth',authRoutes)
        app.use('/api/admin',adminRoutes)
        app.use('/api/user',userRoutes);


        const PORT = process.env.PORT
        app.listen(PORT, () => {
            console.log("Server running")
        })
    } catch (error) {
        console.log("Server failed to start", error)
    }
}

startServer();