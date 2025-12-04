const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
require('uuid');

const screenModel = sequelize.define("screens", {
    screen_id: {
        type: DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey: true
    },

    theatre_id: {
        type: DataTypes.UUID,
        allowNull: false,
        
    },

    screenNumber: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    totalSeats: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    seatCategories: {
        type: DataTypes.JSON,
        allowNull: false,
    }
        }
        );

module.exports = screenModel;
