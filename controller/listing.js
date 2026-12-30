const {listingSchema,reviewSchema} = require("../joi.js");
const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const { query } = require("../routes/listing.js");
const { response } = require("express");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({accessToken:mapToken});


module.exports.indexRoute =  async (req,res)=>{
    let allListings = await Listing.find({});
    res.render("index.ejs",{allListings});
};


module.exports.newRoute = async (req,res)=>{
    // if(!req.isAuthenticated()){
    //     req.flash("error","User not logged in");
    //     return res.redirect("/login")
    // }
    res.render("new.ejs");
};

module.exports.postRoute = (async (req, res, next) => {
        let response = await geocodingClient.forwardGeocode({
            query:req.body.listing.location,
            limit:1
        }).send()

        let url = req.file.path;
        let filename = req.file.filename;
        let newList = new Listing(req.body.listing);
        newList.owner = req.user._id;
        newList.image = {url,filename}

        newList.geometry = response.body.features[0].geometry;
        let savelisting = await newList.save();
        console.log(savelisting)

        req.flash("success", "New listing added successfully");

        res.redirect("/listing");
    });

module.exports.editRoute = async (req,res)=>{
        let {id} = req.params;
        let listing = await Listing.findById(id);
        let originalImgUrl = listing.image.url;
        originalImgUrl = originalImgUrl.replace("/upload","/upload/h_250,w_250")
        res.render("edit.ejs",{listing,originalImgUrl});
    };


module.exports.putRoute = async (req, res) => {
    
        let { id } = req.params;
    
        // let updatedList = await Listing.findByIdAndUpdate(
        //     id,
        //     { ...req.body.listing },
        //     { runValidators: true, new: true }
        // );
        let updatedList = await Listing.findByIdAndUpdate(id,{...req.body.listing,runValidators:true,new:true})

        if(typeof req.file !== "undefined"){
                let url = req.file.path;
                let filename = req.file.filename;
                updatedList.image = {url,filename}
                await updatedList.save();
                console.log(updatedList);
                req.flash("success", "listing edited successfully");
                res.redirect(`/listing/${id}`);
        }
    };

    module.exports.destroyRoute = async(req,res)=>{
        let {id} = req.params;
        let listingToBeDeleted =await Listing.findByIdAndDelete(id);
        console.log(listingToBeDeleted);
        req.flash("success", "listing deleted successfully");
        res.redirect("/listing");
    };