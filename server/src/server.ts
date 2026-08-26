import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';

dotenv.config();

const app = createApp();
// const PORT = process.env.PORT || 5000;
const PORT = Number(process.env.PORT) || 5000;  // <-- cast to number


app.get("/", (_req, res) => {
  res.json({
    message: "Habit Tracker API is running",
    status: "OK",
  });
});


async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Habit Tracker Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
