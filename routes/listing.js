const express = require("express");
const router = express.Router();
const wrapasync = require("../utils/wrapasync.js");
const {listingSchema,reviewSchema} = require("../joi.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { isloggedin, isOwner } = require("../middleware.js");
const { findById } = require("../models/user.js");
const Controller = require("../controller/listing.js");
const multer = require("multer");
const {storage} = require("../cloudconfig.js")
const upload = multer({storage})




const validatelisting = (req, res, next) => {
    let {error} = listingSchema.validate(req.body);
    if(error){
        throw new ExpressError(400,error);
    }else{
        next();
    }
};


// Index route to show all data

router.get("/",Controller.indexRoute)

// new
router.get("/new",isloggedin,Controller.newRoute);

// router.post("/",validatelisting,
//     wrapasync(async (req,res,next)=>{
//     // if(!req.body.listing){
//     //     throw new ExpressError(400,"Send valid data");
//     // }
//         let {title,description,price,location,country} = req.body;
//         let newList = new Listing({
//         title:title,
//         description:description,
//         price:price,
//         location:location,
//         country:country
//         });
//     // if(!newList.title){
//     //     throw new ExpressError(400,"give valid title");
//     // }
//     // if(!newList.description){
//     //     throw new ExpressError(400,"give valid description");
//     // }
//     // if(!newList.country){
//     //     throw new ExpressError(400,"give valid country");
//     // }
//     // if(!newList.location){
//     //     throw new ExpressError(400,"give valid location");
//     // }

//     await newList.save().then(res =>{console.log(res)});
//     req.flash("success","new listing added successfully");

//     res.redirect("/listing");
// }));


router.post("/",upload.single("listing[image]"),validatelisting,wrapasync(Controller.postRoute));

// edit route

router.get("/:id/edit",isloggedin,isOwner,wrapasync(Controller.editRoute))


// router.put("/:id",validatelisting,wrapasync(async(req,res)=>{
//     let {id} = req.params;
//     let {title:newtitle,description:newdescription,price:newprice,location:newlocation} = req.body;
//     let updatedList = await Listing.findByIdAndUpdate(id,{title:newtitle,description:newdescription,price:newprice,location:newlocation},{runValidators:true,new:true});

//     console.log(updatedList);
//     res.redirect("/listing");
// }));


router.put("/:id", isloggedin,isOwner, upload.single("listing[image]"),validatelisting,wrapasync(Controller.putRoute));


// delete route

router.delete("/:id",isloggedin,isOwner,wrapasync(Controller.destroyRoute));


// show route

router.get("/:id",wrapasync(async (req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id)
    .populate({
        path: "reviews",
        populate: {
            path: "author"
        }
    })
    .populate("owner");
    if(!listing){
        req.flash("error", "listing you requested it does not exist!");
        return res.redirect("/listing");
    }
    console.log(listing);
    console.log(listing.owner);
    res.render("show.ejs",{listing});
}));


module.exports = router;
