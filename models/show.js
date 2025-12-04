const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
require('uuid')

const showModel = sequelize.define("shows", {
    id: {
        type: DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey: true
    },

    screen_id: {
        type: DataTypes.UUID,
        allowNull: false,
        
    },

    movie_id: {
        type: DataTypes.UUID,
        allowNull: false,
      
    },

    showDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

   
    timeSlots: {
        type: DataTypes.JSON,
        allowNull: false,
       

}, });

module.exports = showModel;
