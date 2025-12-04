const Theatre = require("./theatre");
const Screen = require("./screen");
const Movie = require("./movies");
const Show = require("./show");


Theatre.hasMany(Screen, {
    foreignKey: "theatre_id",
    onDelete: "CASCADE"
});


Screen.belongsTo(Theatre, {
    foreignKey: "theatre_id"
});


Screen.hasMany(Show, {
    foreignKey: "screen_id",
    onDelete: "CASCADE"
});


Show.belongsTo(Screen, {
    foreignKey: "screen_id"
});

Movie.hasMany(Show, {
    foreignKey: "movie_id",
    onDelete: "CASCADE"
});


Show.belongsTo(Movie, {
    foreignKey: "movie_id"
});

module.exports = { Theatre, Screen, Movie, Show };
