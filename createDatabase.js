const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
    try{

    const con = await mysql.createConnection({
    host:process.env.DB_HOST,
    user:process.env.DB_USER,
    password:process.env.DB_PASSWORD,
    
})


await con.query('create database if not exists movies')



console.log("database created successfully");
await con.end();
    } catch(error){

        console.error('Error creating database', error);
    }
    

}

module.exports = createDatabase;





