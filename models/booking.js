const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const bookingModel = sequelize.define("bookings", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },

    user_id: {
        type: DataTypes.UUID,
        allowNull: false
    },

    theatre_id: {
        type: DataTypes.UUID,
        allowNull: false
    },

    screen_id: {
        type: DataTypes.UUID,
        allowNull: false
    },

    show_id: {
        type: DataTypes.UUID,
        allowNull: false
    },

    category: {
        type: DataTypes.STRING,
        allowNull: false  
    },

    seats: {
        type: DataTypes.JSON,  
        allowNull: false
    },

    numberOfSeats: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    
    payment: {
        type:DataTypes.BOOLEAN,
        defaultValue:true
    }
});

module.exports = bookingModel;
