const Theatres = require('../models/theatre');
const Movies = require('../models/movies');
const Screens = require('../models/screen');
const Shows = require('../models/show');
const User = require('../models/user')
const Booking = require("../models/booking");

exports.showTheatres = async (req, res) => {
    try {
        
        const theatres = await Theatres.findAll();

        if (!theatres || theatres.length === 0) {
            return res.status(404).json({
                status: false,
                message: "No theatres found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "List of all theatres",
            data: theatres
        });

    } catch (error) {
        console.error("Error fetching theatres:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

exports.showMovies = async (req, res) => {
    try {
        const movies = await Movies.findAll();

        if (!movies || movies.length === 0) {
            return res.status(404).json({status:false, message: "No movies found"})
        }

        return res.status(200).json({status:true, message:"list of all movies", data:movies})
    } catch (error) {
        console.error("Error fetching theatres:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
}

exports.getTheatreShows = async (req, res) => {
    try {
        const { theatre_id } = req.body; 

        if (!theatre_id) {
            return res.status(400).json({
                status: false,
                message: "theatre_id is required"
            });
        }

        
        const screens = await Screens.findAll({
            where: { theatre_id },
            attributes: ["screen_id", "screenNumber", "totalSeats"],

            include: [
                {
                    model: Shows,
                    attributes: ["id", "showDate", "timeSlots"],
                    required: false,

                    include: [
                        {
                            model: Movies,
                            attributes: ["movie_id", "title", "poster"],
                        }
                    ]
                }
            ]
        });

        const result = {
            theatre_id,
            screens: screens.map(screen => ({
                screen_id: screen.screen_id,
                screenNumber: screen.screenNumber,
                totalSeats: screen.totalSeats,

                shows: screen.shows.map(show => ({
                    show_id: show.id,
                    showDate: show.showDate,
                    timeSlots: show.timeSlots,

                    movie: {
                        movie_id: show.movie?.movie_id || null,
                        title: show.movie?.title || null,
                        poster: show.movie?.poster || null
                    }
                }))
            }))
        };

        res.json({
            status: true,
            message: "Shows fetched successfully",
            data: result
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message
        });
    }
};

exports.createBooking = async (req, res) => {
    try {
        const {
            user_id,
            theatre_id,
            screen_id,
            show_id,
            category,
            seats,
            numberOfSeats,
            payment
        } = req.body;

        if (!user_id || user_id.trim() === "")
            return res.status(400).json({ status: false, message: "user_id is required" });

        if (!theatre_id || theatre_id.trim() === "")
            return res.status(400).json({ status: false, message: "theatre_id is required" });

        if (!screen_id || screen_id.trim() === "")
            return res.status(400).json({ status: false, message: "screen_id is required" });

        if (!show_id || show_id.trim() === "")
            return res.status(400).json({ status: false, message: "show_id is required" });

        if (!category || category.trim() === "")
            return res.status(400).json({ status: false, message: "category is required" });

        if (!seats || !Array.isArray(seats) || seats.length === 0)
            return res.status(400).json({ status: false, message: "seats must be non-empty array" });

        if (!numberOfSeats || typeof numberOfSeats !== "number")
            return res.status(400).json({ status: false, message: "numberOfSeats is required" });

        if (numberOfSeats !== seats.length)
            return res.status(400).json({
                status: false,
                message: "numberOfSeats must match seats array length"
            });

        const previousBookings = await Booking.findAll({
            where: { screen_id, show_id }
        });

        let alreadyTaken = [];

        previousBookings.forEach(item => {
            const bookedSeats = item.seats || [];
            seats.forEach(s => {
                if (bookedSeats.includes(s)) alreadyTaken.push(s);
            });
        });

        if (alreadyTaken.length > 0) {
            return res.status(400).json({
                status: false,
                message: "Some seats are already booked",
                alreadyTaken
            });
        }

     
        const created = await Booking.create({
            user_id,
            theatre_id,
            screen_id,
            show_id,
            category,
            seats,
            numberOfSeats,
            payment: payment || true
        });

      
        setTimeout(async () => {
            try {
                const booking = await Booking.findOne({
                    where: { id: created.id }
                });

                if (booking && booking.payment === false) {
                    await Booking.destroy({
                        where: { id: created.id }
                    });
                    console.log(`Booking ${created.id} deleted (payment not completed in 30 sec)`);
                } else {
                    console.log(` Booking ${created.id} payment completed. Not deleting.`);
                }
            } catch (err) {
                console.error("Error in auto-delete timer:", err.message);
            }
        }, 30000); 

        return res.status(201).json({
            status: true,
            message: "Booking created. Complete payment within 30 seconds.",
            data: created
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

exports.addReview = async (req, res) => {
    try {
        const { userId, showId, movieId, review } = req.body;

        if (!userId) {
            return res.status(400).json({ status: false, message: "Invalid userId" });
        }
        if (!movieId) {
            return res.status(400).json({ status: false, message: "Invalid movieId" });
        }
        if (!showId) {
            return res.status(400).json({ status: false, message: "Invalid showId" });
        }
        if (!review || review.trim() === "") {
            return res.status(400).json({ status: false, message: "Review field is empty" });
        }

        const user = await User.findOne({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ status: false, message: "User not found" });
        }

        
        const movie = await Movies.findOne({ where: { movie_id: movieId } });
        if (!movie) {
            return res.status(404).json({ status: false, message: "Movie not found" });
        }

    
        const booking = await Booking.findOne({
            where: { 
                user_id: userId,
                show_id: showId,
            
                payment: true
            }
        });

        if (!booking) {
            return res.status(403).json({
                status: false,
                message: "You cannot review this movie because you have not booked it."
            });
        }

        
        const newReview = {
            username: user.username,
            userId: userId,
            review: review,
            reviewedAt: new Date()
        };

        
        const existingReviews = Array.isArray(movie.reviews) ? movie.reviews : [];
        existingReviews.push(newReview);

        movie.reviews = existingReviews;

        await movie.save();

        return res.status(200).json({
            status: true,
            message: "Review added successfully",
            reviews: movie.reviews
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};







