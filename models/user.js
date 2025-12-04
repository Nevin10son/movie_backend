const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const uuid = require('uuid');



const userModel = sequelize.define('user',{
    id: {
        type:DataTypes.UUID,
        defaultValue:DataTypes.UUIDV4,
        primaryKey:true
    },

    username: {
        type:DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type:DataTypes.STRING,
        allowNull:false,
    },
    
    password: {
        type: DataTypes.STRING,
        allowNull:true
    },

    role: {
        type:DataTypes.ENUM("admin", "user"),
        default:'user'
    },

    profileImage: {
        type: DataTypes.STRING,
        allowNull:true
    }
}

)

module.exports = userModel;