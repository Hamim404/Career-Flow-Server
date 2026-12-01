import { MongoClient } from "mongodb";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
const mongoUri = process.env.MONGODB_URI;

const client = new MongoClient(mongoUri);

const db = client.db("career-flow");
const jobCollection = db.collection("jobs");
const companyCollection = db.collection("companies");
export async function connectToMongoDB() {
  try {
    await client.connect();
    app.get("/", (req, res) => {
      res.send("Server is running");
    });
    app.get("/api/jobs", async (req, res) => {
      const jobs = await jobCollection.find().toArray();
      res.send(jobs);
    });
    app.post("/api/jobs", async (req, res) => {
      const job = req.body;
      const result = await jobCollection.insertOne(job);
      res.send(result);
    });
    app.get("/api/companies", async (req, res) => {
      const companies = await companyCollection.find().toArray();
      res.send(companies);
    });
    app.post("/api/companies", async (req, res) => {
      const company = req.body;
      const result = await companyCollection.insertOne(company);
      res.send(result);
    });

    return client;
  } catch (err) {
    console.dir(err);
  }
}
connectToMongoDB();
app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});
