import express from "express"
import cors from "cors"
import { config } from "./config/env.js"
import { UserRepositoryImpl } from "./infrastructure/database/UserRepositoryImpl.js"
import { InventoryRepositoryImpl } from "./infrastructure/database/InventoryRepositoryImpl.js"
import { ActivityLogRepositoryImpl } from "./infrastructure/database/ActivityLogRepositoryImpl.js"
import { NotificationRepositoryImpl } from "./infrastructure/database/NotificationRepositoryImpl.js"
import { createAuthRoutes } from "./interfaces/http/routes/authRoutes.js"
import { createInventoryRoutes } from "./interfaces/http/routes/inventoryRoutes.js"
import { createActivityLogRoutes } from "./interfaces/http/routes/activityLogRoutes.js"
import { createUserRoutes } from "./interfaces/http/routes/userRoutes.js"
import { createLendingRoutes } from "./interfaces/http/routes/lendingRoutes.js"
import { createNotificationRoutes } from "./interfaces/http/routes/notificationRoutes.js"
import { createProfileRoutes } from "./interfaces/http/routes/profileRoutes.js"
import { errorMiddleware } from "./interfaces/http/middlewares/errorMiddleware.js"

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files at /api/uploads
app.use("/api/uploads", express.static("uploads"))

// Initialize repositories
const userRepository = new UserRepositoryImpl()
const inventoryRepository = new InventoryRepositoryImpl()
const activityLogRepository = new ActivityLogRepositoryImpl()
const notificationRepository = new NotificationRepositoryImpl()

// Routes
app.use("/api/auth", createAuthRoutes(userRepository))
app.use("/api/inventory", createInventoryRoutes(inventoryRepository))
app.use("/api/activity-logs", createActivityLogRoutes(activityLogRepository))
app.use("/api/users", createUserRoutes(userRepository))
app.use("/api/lendings", createLendingRoutes())
app.use("/api/notifications", createNotificationRoutes(notificationRepository))
app.use("/api/profile", createProfileRoutes(userRepository))

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() })
})

// Error handling
app.use(errorMiddleware)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" })
})

// Start server
app.listen(config.port, 'localhost', () => {
  console.log(`[Server] Running on http://localhost:${config.port}`)
})

export default app
