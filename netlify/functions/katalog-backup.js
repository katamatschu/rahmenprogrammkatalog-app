const { getStore } = require("@netlify/blobs");

exports.handler = async (event, context) => {
  const authHeader = event.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return { statusCode: 401, body: JSON.stringify({ error: "Falsches oder fehlendes Passwort" }) };
  }

  try {
    const store = getStore("rahmenprogramm");
    const { blobs } = await store.list({ prefix: "backup-" });
    
    // Sort descending by key (newest first)
    blobs.sort((a, b) => b.key.localeCompare(a.key));

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ backups: blobs.map(b => b.key) })
    };
  } catch (error) {
    console.error("Error reading backups:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Interner Serverfehler beim Laden der Backups", details: error.message })
    };
  }
};
