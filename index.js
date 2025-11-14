import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Load environment variables
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://mods:rkYgHLEDQw1LLxvx@cluster0.3booq2e.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Create MongoDB client
const client = new MongoClient(MONGO_URI);

async function main() {
  try {
    // Connect to database
    await client.connect();
    const db = client.db("marsdb");
    const photosCollection = db.collection("photos");

    console.log("✅ Connected to MongoDB");

    // Root endpoint
    app.get("/", (req, res) => {
      res.send("🚀 Mars Object Detection API (Node.js + MongoDB) is running!");
    });

    // GET: fetch photos (optionally filtered by sol and limited)
    app.get("/api/photos", async (req, res) => {
      try {
        const { sol, limit } = req.query;
        const query = sol ? { sol: parseInt(sol) } : {};
        const photos = await photosCollection
          .find(query)
          .limit(parseInt(limit) || 20)
          .toArray();
        res.json({ photos });
      } catch (err) {
        console.error("❌ Error fetching photos:", err);
        res.status(500).json({ message: "Error fetching photos" });
      }
    });

    // POST: add a new photo manually
    app.post("/api/photos", async (req, res) => {
      try {
        const photo = req.body;
        await photosCollection.insertOne(photo);
        res.status(201).json({ message: "✅ Photo added successfully!" });
      } catch (err) {
        console.error("❌ Error adding photo:", err);
        res.status(500).json({ message: "Error adding photo" });
      }
    });

    // Start server
    app.listen(PORT, () =>
      console.log(`🌍 Server running on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err);
  }
}

main();

// async function insertSampleData() {
//   try {
//     const photos = [
//       {
//         id: 1,
//         sol: 1000,
//         camera: "FHAZ",
//         img_src: "https://example.com/mars_image_1.jpg",
//         earth_date: "2015-05-30",
//         rover: "Curiosity",
//       },
//       {
//         id: 2,
//         sol: 1001,
//         camera: "RHAZ",
//         img_src: "https://example.com/mars_image_2.jpg",
//         earth_date: "2015-05-31",
//         rover: "Curiosity",
//       },
//     ];

//     const db = client.db("marsdb");
//     const collection = db.collection("photos");

//     const result = await collection.insertMany(photos);
//     console.log("✅ Inserted sample data:", result.insertedCount);
//   } catch (err) {
//     console.error("❌ Insert failed:", err);
//   }
// }
