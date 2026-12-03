import { MongoClient, ObjectId } from "mongodb";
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
      const date = new Date();
      job.createdAt = date;
      job.updatedAt = date;
      const result = await jobCollection.insertOne(job);
      res.send(result);
    });
    app.get("/api/companies", async (req, res) => {
      //filtering companies based on query parameters by recruiterId
      const recruiterId = req.query.recruiterId;
      if (recruiterId) {
        //find one company by recruiterId
        const company = await companyCollection.findOne({
          recruiterId: recruiterId,
        });
        res.send(company);
        return;
      }

      const companies = await companyCollection.find().toArray();
      res.send(companies);
    });
    app.post("/api/companies", async (req, res) => {
      const company = req.body;
      const date = new Date();
      company.createdAt = date;
      company.updatedAt = date;
      const result = await companyCollection.insertOne(company);
      res.send(result);
    });
    app.patch("/api/companies/:id", async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
          return res.status(400).send({ message: "Invalid company id." });
        }

        // never let the client overwrite these
        const { _id, recruiterId, ...updates } = req.body;
        const result = await companyCollection.updateOne(
          { _id: new ObjectId(id), recruiterId }, // must belong to this recruiter
          { $set: { ...updates, updatedAt: new Date() } },
        );

        if (result.matchedCount === 0) {
          return res.status(404).send({ message: "Company not found." });
        }
        res.send({ success: true });
      } catch (err) {
        console.error("PATCH /api/companies error:", err);
        res.status(500).send({ message: "Failed to update company." });
      }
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
