const { getStore } = require("@netlify/blobs");

exports.handler = async (event, context) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const authHeader = event.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return { statusCode: 401, body: JSON.stringify({ error: "Falsches oder fehlendes Passwort" }) };
  }

  try {
    const payload = JSON.parse(event.body);
    if (!Array.isArray(payload)) {
      return { statusCode: 400, body: JSON.stringify({ error: "Daten müssen ein Array sein" }) };
    }
    
    if (payload.length === 0) {
      return { statusCode: 400, body: JSON.stringify({ error: "Das Array darf nicht leer sein" }) };
    }

    // Rough safety check for expected length
    if (payload.length < 2900 || payload.length > 3500) {
      return { statusCode: 400, body: JSON.stringify({ error: `Eintragszahl (${payload.length}) weicht zu stark vom Normalwert ab.` }) };
    }

    // Validation
    for (let i = 0; i < payload.length; i++) {
      let item = payload[i];
      if (!item.programm && !item.titel) return { statusCode: 400, body: JSON.stringify({ error: `Eintrag an Position ${i} hat kein Programm/Titel.` }) };
      if (!item.stadt) return { statusCode: 400, body: JSON.stringify({ error: `Eintrag an Position ${i} hat keine Stadt.` }) };
      if (!item.wochentag) return { statusCode: 400, body: JSON.stringify({ error: `Eintrag an Position ${i} hat keinen Wochentag.` }) };
      if (!item.prioritaet && !item.status) return { statusCode: 400, body: JSON.stringify({ error: `Eintrag an Position ${i} hat keine Priorität/Status.` }) };
      
      // Remove internal _id
      delete item._id;
    }
    
    // Check for <script> tags
    const dataStr = JSON.stringify(payload);
    if (dataStr.toLowerCase().includes("<script")) {
       return { statusCode: 400, body: JSON.stringify({ error: "HTML-Script-Tags sind nicht zulässig." }) };
    }

    const store = getStore("rahmenprogramm");
    const currentData = await store.get("katalog-current", { type: "json" });
    
    // Backup current data if it exists
    if (currentData) {
      const now = new Date();
      const pad = n => n.toString().padStart(2, '0');
      const timestamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
      await store.setJSON(`backup-${timestamp}`, currentData);
    }

    // Save new data
    await store.setJSON("katalog-current", payload);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: true, count: payload.length })
    };
  } catch (error) {
    console.error("Error saving to blobs:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Interner Serverfehler beim Speichern", details: error.message })
    };
  }
};
