const express = require('express')
const axios = require('axios')
const cors = require('cors')
const Redis = require('redis')

const app = express()

// Middleware setup
app.use(express.urlencoded({ extended: true }))
app.use(cors())

// Create Redis client
const redisClient = Redis.createClient()

// Cache expiration time (in seconds)
const DEFAULT_EXPIRATION = 3600

// Connect to Redis before handling requests
;(async () => {
    await redisClient.connect()
    console.log("Redis connected")
})()

/**
 * Generic cache handler:
 * - Checks Redis first
 * - If data exists → return cached data
 * - If not → fetch using callback and store in Redis
 */
const getOrSetCache = async (key, cb) => {
    const cached = await redisClient.get(key)

    // Return cached data if available
    if (cached) {
        return JSON.parse(cached)
    }

    // Fetch fresh data if cache miss
    const freshData = await cb()

    // Store in Redis cache
    await redisClient.setEx(
        key,
        DEFAULT_EXPIRATION,
        JSON.stringify(freshData)
    )

    return freshData
}

/**
 * Route: Redis-based caching (manual version)
 */
app.get('/photos-redis', async (req, res) => {
    const albumId = req.query.albumId

    try {
        const cached = await redisClient.get(`photos?albumId=${albumId}`)

        // Cache hit
        if (cached) {
            console.log("Data found in redis cache")
            return res.json(JSON.parse(cached))
        }

        // Cache miss
        console.log("Data not found in redis cache")

        const { data } = await axios.get("https://jsonplaceholder.typicode.com/photos",{ params: { albumId } })

        // Store in cache
        await redisClient.setEx(
            `photos?albumId=${albumId}`,
            DEFAULT_EXPIRATION,
            JSON.stringify(data)
        )

        return res.json(data)

    } catch (err) {
        console.error(err)
        res.status(500).send("Server error")
    }

})

/**
 * Route: Using reusable cache helper (getOrSetCache)
 */
app.get('/photos', async (req, res) => {

    const albumId = req.query.albumId

    const photos = await getOrSetCache(
        `photos?albumId=${albumId}`,
        async () => {
            const { data } = await axios.get(`http://jsonplaceholder.typicode.com/photos/`, { params: { albumId } })
            return data
        }
    )

    res.json(photos)
})

/**
 * Health check route
 */
app.get('/', async (req, res) => {
    res.json({ message: 'server running' })
})

// Start server
app.listen('5000', () => {
    console.log('server running in 3000')
})