const { getStore } = require("@netlify/blobs");

exports.handler = async (event, context) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const store = getStore("rahmenprogramm");
    const data = await store.get("katalog-current", { type: "json" });
    
    if (!data) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Keine Live-Daten gefunden" })
      };
    }
    
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    };
  } catch (error) {
    console.error("Error reading from blobs:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Interner Serverfehler beim Laden der Live-Daten", details: error.message })
    };
  }
};
