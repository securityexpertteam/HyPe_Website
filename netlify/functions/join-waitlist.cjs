require("dotenv").config({ path: ".env" });

const { MongoClient } = require("mongodb");

let clientPromise;

const getClient = () => {
  if (!clientPromise) {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured.");
    }
    clientPromise = new MongoClient(process.env.MONGODB_URI).connect();
  }
  return clientPromise;
};

const response = (statusCode, message) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message }),
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return response(405, "Method not allowed.");
  }

  let input;
  try {
    input = JSON.parse(event.body || "{}");
  } catch {
    return response(400, "Invalid request.");
  }

  const fullName = String(input.fullName || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const countryCode = String(input.countryCode || "").trim();
  const phone = String(input.phone || "").replace(/\D/g, "");
  const gender = String(input.gender || "").trim();
  const wantsPremium = input.premiumInterest === true;
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const countryCodeIsValid = /^\+\d{1,4}$/.test(countryCode);
  const phoneIsValid = /^\d{6,14}$/.test(phone);
  const allowedGenders = ["Male", "Female", "Other", "Prefer not to say"];

  if (fullName.length < 2 || !emailIsValid || !countryCodeIsValid || !phoneIsValid || (gender && !allowedGenders.includes(gender)) || input.consent !== true) {
    return response(400, "Enter a valid name, email, phone number, and consent.");
  }

  try {
    const client = await getClient();
    const database = client.db(process.env.MONGODB_DB_NAME || "HyPe");
    const collection = database.collection("Waitlist");
    await collection.createIndex({ email: 1 }, { unique: true });
    await collection.insertOne({
      fullName,
      email,
      countryCode,
      phone,
      ...(gender ? { gender } : {}),
      wantsPremium,
      consent: true,
      consentedAt: new Date(),
      source: "website",
      createdAt: new Date(),
    });
    return response(201, "Thanks. We will contact you when early access opens.");
  } catch (error) {
    if (error && error.code === 11000) {
      return response(200, "That email is already on the waitlist.");
    }
    console.error("Waitlist insert failed", error);
    return response(500, "We could not save your details. Please try again.");
  }
};