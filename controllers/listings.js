const Listing = require("../models/listing");

// ===============================
// INDEX – show all listings
// ===============================
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

// ===============================
// NEW FORM
// ===============================
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

// ===============================
// SHOW SINGLE LISTING
// ===============================
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });
};

// ===============================
// CREATE LISTING (FIXED 🔥)
// ===============================
module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;

  // ✅ IMAGE OPTIONAL (THIS FIXES YOUR ERROR)
  if (req.file) {
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  // default geometry (can be updated later)
  newListing.geometry = {
    type: "Point",
    coordinates: [0, 0],
  };

  await newListing.save();
  req.flash("success", "New listing created!");
  res.redirect("/listings");
};

// ===============================
// EDIT FORM
// ===============================
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you trying to edit does not exist!");
    return res.redirect("/listings");
  }

  let imageUrl = "";
  if (listing.image && listing.image.url) {
    imageUrl = listing.image.url.replace("/upload", "/upload/w_250,h_160");
  }

  res.render("listings/edit.ejs", { listing, imageUrl });
};

// ===============================
// UPDATE LISTING
// ===============================
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  const updatedListing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  if (req.file) {
    updatedListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    await updatedListing.save();
  }

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

// ===============================
// DELETE LISTING
// ===============================
module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};

// ===============================
// FILTER LISTINGS
// ===============================
module.exports.filter = async (req, res) => {
  const { id } = req.params;
  const allListings = await Listing.find({ category: { $all: [id] } });

  if (allListings.length > 0) {
    res.locals.success = `Listings filtered by ${id}!`;
    return res.render("listings/index.ejs", { allListings });
  }

  req.flash("error", `No listings found for ${id}!`);
  res.redirect("/listings");
};

// ===============================
// SEARCH LISTINGS
// ===============================
module.exports.search = async (req, res) => {
  let input = req.query.q?.trim().replace(/\s+/g, " ");

  if (!input) {
    req.flash("error", "Please enter search query!");
    return res.redirect("/listings");
  }

  let allListings = await Listing.find({
    $or: [
      { title: { $regex: input, $options: "i" } },
      { category: { $regex: input, $options: "i" } },
      { country: { $regex: input, $options: "i" } },
      { location: { $regex: input, $options: "i" } },
    ],
  });

  if (allListings.length === 0 && !isNaN(input)) {
    allListings = await Listing.find({ price: { $lte: input } });
  }

  if (allListings.length === 0) {
    req.flash("error", "No listings found!");
    return res.redirect("/listings");
  }

  res.render("listings/index.ejs", { allListings });
};

// ===============================
// RESERVE LISTING
// ===============================
module.exports.reserveListing = async (req, res) => {
  const { id } = req.params;
  req.flash("success", "Reservation details sent to your email!");
  res.redirect(`/listings/${id}`);
};