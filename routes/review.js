const express = require("express");
const router = express.Router({mergeParams: true});
const wrapasync = require("../utils/wrapasync.js");
const {listingSchema,reviewSchema} = require("../joi.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const {isloggedin, isReviewAuthor} = require("../middleware.js")
const Controller = require("../controller/review.js");





const validatereview = (req, res, next) => {
    let {error} = reviewSchema.validate(req.body);
    if(error){
        throw new ExpressError(400,error);
    }else{
        next();
    }
};


// review route

router.post("/",isloggedin,validatereview ,wrapasync(Controller.postReview));

// delete review route

router.delete("/:reviewId",isloggedin,isReviewAuthor,wrapasync(Controller.deleteReview));

module.exports = router;