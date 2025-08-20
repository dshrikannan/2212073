// src/utils/logger.js

export async function logEvent({ stack, level, pkg, message }) {
  try {
    const response = await fetch("http://20.244.56.144/evaluation-service/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // If your API requires authorization, add it here
        // "Authorization": "Bearer <your-token>"
      },
      body: JSON.stringify({
        stack,
        level,
        package: pkg,
        message,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Logging failed:", data);
    } else {
      console.log("Log sent successfully:", data);
    }
  } catch (error) {
    console.error("Error while logging:", error);
  }
}
