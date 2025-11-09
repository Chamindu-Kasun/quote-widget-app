import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function GET() {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const querySnapshot = await getDocs(collection(db, "messages"));
    const quotes = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Extract only the text field
      if (data.text) {
        quotes.push({
          text: data.text,
          author: data.author || "" 
        });
      }
    });

    if (quotes.length === 0) {
      return new Response(JSON.stringify({ error: "No quotes found" }), {
        status: 404,
        headers,
      });
    }

    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

    return new Response(JSON.stringify(randomQuote), {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Error fetching quotes:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch quotes" }), {
      status: 500,
      headers,
    });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
