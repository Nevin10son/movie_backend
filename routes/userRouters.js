const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController')

router.get('/showTheatre',UserController.showTheatres);
router.get('/getMovies', UserController.showMovies);
router.get('/getTheatreShows', UserController.getTheatreShows);
router.post('/bookTickets',UserController.createBooking);
router.post('/addReview',UserController.addReview);



module.exports = router;
