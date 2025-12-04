const Theatre = require('../models/theatre');
const Movie = require('../models/movies');
const Show = require('../models/show');
const Screen = require('../models/screen')
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');

exports.addTheatre = async (req, res) => {
    try {
        const { 
            name, 
            location, 
            totalSeats, 
            totalScreens, 
            contactNumber, 
            rating, 
            address, 
            city  
        } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({ status: false, message: "Invalid name" });
        }

        if (!location || location.trim() === "") {
            return res.status(400).json({ status: false, message: "Invalid location" });
        }

        if (!totalSeats || isNaN(totalSeats)) {
            return res.status(400).json({ status: false, message: "Total seats field is missing or invalid" });
        }

        if (!totalScreens || isNaN(totalScreens)) {
            return res.status(400).json({ status: false, message: "Total screens field is missing or invalid" });
        }

        if (!contactNumber) {
            return res.status(400).json({ status: false, message: "Contact number field is missing" });
        }

        if (contactNumber.length !== 10) {
            return res.status(400).json({ status: false, message: "Invalid mobile number" });
        }

        if (!address || address.trim() === "") {
            return res.status(400).json({ status: false, message: "Address field is missing" });
        }

        if (!city || city.trim() === "") {
            return res.status(400).json({ status: false, message: "City field is empty" });
        }

       
        const existingTheatre = await Theatre.findOne({
            where: {
                [Op.and]: [{ name }, { location }]
            }
        });

        if (existingTheatre) {
            return res.status(400).json({ status: false, message: "Theatre already exists at this location" });
        }

        
        const newTheatre = await Theatre.create({
            name,
            location,
            totalSeats,
            totalScreens,
            contactNumber,
            rating,
            address,
            city
        });

        return res.status(201).json({
            status: true,
            message: "Theatre created successfully",
            data: newTheatre
        });

    } catch (error) {
        console.error("Add Theatre Error:", error);
        return res.status(500).json({
            status: false,
            message: "Failed to add theatre",
            error: error.message
        });
    }
};



exports.addScreens = async (req, res) => {
    try {
        const {
            theatreId,
            screenNumber,
            totalSeats,
            seatCategories
        } = req.body;

       

        if (!theatreId || theatreId.trim() === "") {
            return res.status(400).json({
                status: false,
                message: "theatreId is required"
            });
        }

        if (!screenNumber || isNaN(screenNumber)) {
            return res.status(400).json({
                status: false,
                message: "screenNumber must be a valid number"
            });
        }

        if (!totalSeats || isNaN(totalSeats) || totalSeats <= 0) {
            return res.status(400).json({
                status: false,
                message: "totalSeats must be a positive number"
            });
        }

        if (!seatCategories || typeof seatCategories !== "object") {
            return res.status(400).json({
                status: false,
                message: "seatCategories must be a valid JSON object"
            });
        }

      

        const theatreExist = await Theatre.findByPk(theatreId);
        if (!theatreExist) {
            return res.status(404).json({
                status: false,
                message: "Invalid theatreId - theatre not found"
            });
        }

        

        const newScreen = await Screen.create({
            theatre_id: theatreId,
            screenNumber,
            totalSeats,
            seatCategories
        });

        return res.status(201).json({
            status: true,
            message: "Screen added successfully",
            data: newScreen
        });

    } catch (error) {
        console.error("Error adding screen:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

exports.addMovies = async (req, res) => {
    try {
        let { 
            title, 
            description, 
            duration, 
            genre, 
            reviews, 
            language, 
            releaseDate  
        } = req.body;

        console.log(genre)
        console.log(Array.isArray(genre)) 

      
        if (!req.files || !req.files.poster) {
            return res.status(400).json({
                status: false,
                message: "Poster image is required"
            });
        }

        const posterFile = req.files.poster;
        console.log(posterFile);

      
        const allowedExtensions = [".png", ".jpg", ".jpeg", ".webp"];
        const fileExt = path.extname(posterFile.name).toLowerCase();

        if (!allowedExtensions.includes(fileExt)) {
            return res.status(400).json({
                status: false,
                message: "Poster must be an image (png, jpg, jpeg, webp)"
            });
        }

        
        if (!title || title.trim() === "") {
            return res.status(400).json({ status: false, message: "title is required" });
        }

        if (!description || description.trim() === "") {
            return res.status(400).json({ status: false, message: "description is required" });
        }

        if (!duration || duration <= 0) {
            return res.status(400).json({ status: false, message: "duration must be a valid number" });
        }

        if (genre) {
            try {
                genre = JSON.parse(genre);   // convert string → array
                console.log(genre)
            } catch (e) {
                return res.status(400).json({
                    status: false,
                    message: "genre must be a valid JSON array"
                });
            }
        }


        if (!genre || !Array.isArray(genre) || genre.length === 0) {
            return res.status(400).json({
                status: false,
                message: "genre must be a non-empty array"
            });
        }

        if (reviews && !Array.isArray(reviews)) {
            return res.status(400).json({
                status: false,
                message: "reviews must be an array"
            });
        }

        if (!language || language.trim() === "") {
            return res.status(400).json({ status: false, message: "language is required" });
        }

        if (!releaseDate || releaseDate.trim() === "") {
            return res.status(400).json({ status: false, message: "releaseDate is required" });
        }

        if (isNaN(Date.parse(releaseDate))) {
            return res.status(400).json({
                status: false,
                message: "releaseDate must be a valid date"
            });
        }

       
        const uploadDir = path.join(__dirname, "..", "uploads", "posters");
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

     
        const fileName = "poster-" + Date.now() + fileExt;
        const savePath = path.join(uploadDir, fileName);

  
        await posterFile.mv(savePath);

      
        const posterPath = `/uploads/posters/${fileName}`;

  
        const newMovie = await Movie.create({
            title,
            description,
            duration,
            genre,
            reviews: reviews || [],
            poster: posterPath,
            language,
            releaseDate
        });

        return res.status(201).json({
            status: true,
            message: "Movie added successfully",
            data: newMovie
        });

    } catch (error) {
        console.error("Error adding movie:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};


exports.addShows = async (req, res) => {
    try {
        console.log(req.body)
        let { screen_id, movie_id, showDate, timeSlots } = req.body;
        console.log(typeof timeSlots)

       
        if (timeSlots) {
            try {
                if (typeof timeSlots === "string") {
                    timeSlots = JSON.parse(timeSlots);
                    console.log(timeSlots)
                }
            } catch (err) {
                return res.status(400).json({
                    status: false,
                    message: "timeSlots must be a valid JSON array"
                });
            }
        }

       

        if (!screen_id) {
            return res.status(400).json({
                status: false,
                message: "screen_id is required"
            });
        }

        if (!movie_id) {
            return res.status(400).json({
                status: false,
                message: "movie_id is required"
            });
        }

        if (!showDate || !Date.parse(showDate)) {
            return res.status(400).json({
                status: false,
                message: "showDate must be a valid date (YYYY-MM-DD)"
            });
        }

        if (!timeSlots || !Array.isArray(timeSlots) || timeSlots.length === 0) {
            return res.status(400).json({
                status: false,
                message: "timeSlots must be a non-empty array (e.g. ['10:00', '14:00'])"
            });
        }

      
        for (const time of timeSlots) {
            if (!/^\d{2}:\d{2}$/.test(time)) {
                return res.status(400).json({
                    status: false,
                    message: `Invalid time format: ${time}. Expected format HH:mm`
                });
            }
        }

       
        const screenExists = await Screen.findByPk(screen_id);
        if (!screenExists) {
            return res.status(400).json({
                status: false,
                message: "Screen not found"
            });
        }

        const movieExists = await Movie.findByPk(movie_id);
        if (!movieExists) {
            return res.status(400).json({
                status: false,
                message: "Movie not found"
            });
        }

       
        const incomingTimes = timeSlots.map(t => new Date(`${showDate}T${t}:00`));

      
        const existingShows = await Show.findAll({
            where: {
                screen_id,
                showDate
            }
        });

        for (const existing of existingShows) {
            const existingStart = new Date(`${existing.showDate}T${existing.timeSlot}:00`);
            const existingEnd = new Date(existingStart.getTime() + 3 * 60 * 60 * 1000);

            for (const newShowStart of incomingTimes) {
                const newShowEnd = new Date(newShowStart.getTime() + 3 * 60 * 60 * 1000);

                const overlap =
                    (newShowStart >= existingStart && newShowStart < existingEnd) ||    // starts inside
                    (newShowEnd > existingStart && newShowEnd <= existingEnd) ||        // ends inside
                    (newShowStart <= existingStart && newShowEnd >= existingEnd);       // covers completely

                if (overlap) {
                    return res.status(400).json({
                        status: false,
                        message: `Cannot add show at ${newShowStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Another show is already within 3 hours on the same screen.`
                    });
                }
            }
        }

        const showRecords = [];

        for (const slot of timeSlots) {
            const show = await Show.create({
                screen_id,
                movie_id,
                showDate,
                timeSlots: slot
            });

            showRecords.push(show);
        }

        return res.status(201).json({
            status: true,
            message: "Shows added successfully",
            data: showRecords
        });

    } catch (error) {
        console.error("Error adding show:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    }
};






