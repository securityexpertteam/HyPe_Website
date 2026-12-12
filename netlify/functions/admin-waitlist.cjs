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

const response = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const authorizeAdmin = async (token) => {
  const apiBaseUrl = (process.env.API_BASE_URL || process.env.VITE_API_URL || "https://api.hypegenieai.com/api").replace(/\/$/, "");
  const params = new URLSearchParams({ q: "", limit: "1", skip: "0" });
  const result = await fetch(`${apiBaseUrl}/users/admin/list?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (result.ok) return null;

  const payload = await result.json().catch(() => ({}));
  const message = payload?.message || payload?.error || (result.status === 401
    ? "Your admin session is invalid. Please sign in again."
    : result.status === 403
      ? "Admin MFA verification required or expired."
      : "Unable to verify admin access.");
  return response(result.status, { message });
};

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return response(405, { message: "Method not allowed." });
  }

  const headers = event.headers || {};
  const authorization = headers.authorization || headers.Authorization || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return response(401, { message: "Admin access is required." });
  }

  try {
    const authorizationError = await authorizeAdmin(token);
    if (authorizationError) return authorizationError;

    const params = new URLSearchParams(event.rawQueryString || event.rawQuery || "");
    const query = event.queryStringParameters || {};
    const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || params.get("limit") || "25", 10) || 25));
    const skip = Math.max(0, Number.parseInt(query.skip || params.get("skip") || "0", 10) || 0);
    const search = (query.q || params.get("q") || "").trim().slice(0, 100);
    const searchPattern = search ? new RegExp(escapeRegex(search), "i") : null;
    const filter = searchPattern
      ? { $or: [{ fullName: searchPattern }, { email: searchPattern }, { phone: searchPattern }] }
      : {};

    const client = await getClient();
    const database = client.db(process.env.MONGODB_DB_NAME || "HyPe");
    const collection = database.collection("Waitlist");
    const [total, records] = await Promise.all([
      collection.countDocuments(filter),
      collection.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
    ]);

    return response(200, {
      items: records.map((record) => ({
        waitlistID: String(record._id),
        fullName: record.fullName || "",
        email: record.email || "",
        countryCode: record.countryCode || "",
        phone: record.phone || "",
        gender: record.gender || "",
        wantsPremium: record.wantsPremium === true,
        consent: record.consent === true,
        consentedAt: record.consentedAt || null,
        source: record.source || "",
        createdAt: record.createdAt || null,
      })),
      total,
      limit,
      skip,
    });
  } catch (error) {
    console.error("Admin waitlist lookup failed", error);
    return response(500, { message: "Unable to load waitlist entries." });
  }
};
