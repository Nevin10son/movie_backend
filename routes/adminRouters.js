const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController')
const {verifyToken} = require('../middlewares/auth')

router.post('/addTheatre', AdminController.addTheatre);
router.post('/addScreen',AdminController.addScreens);
router.post('/addMovies',AdminController.addMovies);
router.post('/addShows',AdminController.addShows);


module.exports = router;