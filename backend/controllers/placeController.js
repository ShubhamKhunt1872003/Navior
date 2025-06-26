import Place from "../models/Place.js";

// @desc Get all places with pagination, search and category filter
// @route GET /api/places
// @access Public
export const getPlaces = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const category = req.query.category || "";

    const query = {};

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    if (category) {
      query.type = category;
    }

    const total = await Place.countDocuments(query);
    const places = await Place.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: places,
    });
  } catch (error) {
    console.error("Error fetching places:", error);
    res.status(500).json({ message: "Server error" });
  }
};


