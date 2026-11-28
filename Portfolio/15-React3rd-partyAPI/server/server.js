import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import sw from "../public/data/data.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

//define mongodb schemas and models
const movieSchema = new mongoose.Schema({
  episode: { type: String, required: true, unique: true },
  title: String,
  year: Number,
  poster: String,
  best_character: {
    name: String,
    affiliation: String,
    image: String,
    bio: String,
  },
  likes: { type: Number, default: 0 },
  dislikes: { type: Number, default: 0 },
});

const commentSchema = new mongoose.Schema({
  episode: { type: String, required: true },
  name: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Movie = mongoose.model("Movie", movieSchema);
const Comment = mongoose.model("Comment", commentSchema);

//seed initial movies from data.js if database is empty
async function seedDatabase() {
  const count = await Movie.countDocuments();
  if (count === 0) {
    const initialMovies = sw.map((m) => ({
      ...m,
      likes: 0,
      dislikes: 0,
    }));
    await Movie.insertMany(initialMovies);
    console.log("Seeded MongoDB with initial Star Wars movies.");
  }
}


//get all movies
app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find().sort({ episode: 1 });
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch movies" });
  }
});

//get a single movie by ep
app.get("/api/movies/:episode", async (req, res) => {
  try {
    const movie = await Movie.findOne({ episode: req.params.episode });
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch movie" });
  }
});

//patch like or dislike on a movie
app.patch("/api/movies/:episode/:type", async (req, res) => {
  const { episode, type } = req.params;
  if (type !== "like" && type !== "dislike") {
    return res.status(400).json({ error: "Invalid vote type" });
  }

  const field = type === "like" ? "likes" : "dislikes";

  try {
    const updatedMovie = await Movie.findOneAndUpdate(
      { episode },
      { $inc: { [field]: 1 } },
      { new: true }
    );
    if (!updatedMovie) return res.status(404).json({ error: "Movie not found" });
    res.json(updatedMovie);
  } catch (err) {
    res.status(500).json({ error: "Failed to update vote" });
  }
});

//get all comments for a movie
app.get("/api/movies/:episode/comments", async (req, res) => {
  try {
    const comments = await Comment.find({ episode: req.params.episode }).sort({
      createdAt: 1,
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch comments" });
  }
});

//post a new comment to mongo
app.post("/api/movies/:episode/comments", async (req, res) => {
  const { name, text } = req.body;
  if (!name?.trim() || !text?.trim()) {
    return res.status(400).json({ error: "Name and comment text are required" });
  }

  try {
    const newComment = await Comment.create({
      episode: req.params.episode,
      name: name.trim(),
      text: text.trim(),
    });
    res.status(201).json(newComment);
  } catch (err) {
    res.status(500).json({ error: "Failed to save comment" });
  }
});

//connect to mongo and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });