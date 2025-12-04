const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
require("uuid");

const movieModel = sequelize.define("movies", {
    movie_id: {
        type: DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey: true
    },

    title: {
        type: DataTypes.STRING,
        allowNull: false
    },

    description: {
        type:DataTypes.STRING,
        allowNull: false
    },

    duration: {
        type:DataTypes.STRING,
        allowNull:false
    },

    genre: {
        type:DataTypes.JSON,
        allowNull:false
    },

    reviews: {
        type: DataTypes.JSON,
        defaultValue:[]
    },

    poster: {
        type: DataTypes.STRING,           
        allowNull: true,
       
    },

    language: {
        type: DataTypes.STRING,
        allowNull: false
    }, 
    releaseDate: {
        type:DataTypes.DATE,
        allowNull:false
    }

}, );

module.exports = movieModel;
