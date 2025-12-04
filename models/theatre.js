const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
require('uuid');

const theatreModel = sequelize.define("theatres", {
    theatre_id: {
        type: DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    location: {
        type: DataTypes.STRING,
        allowNull: false
    },
    totalSeats: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    totalScreens: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    contactNumber: {
        type: DataTypes.STRING,
        allowNull: true
    },
    rating: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    city: {
        type: DataTypes.STRING,
        allowNull: false
    }
},);

module.exports = theatreModel;
