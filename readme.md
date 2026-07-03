# RedisFlow - Redis Caching with Node.js & Express

RedisFlow is a backend project that demonstrates how Redis can be used to improve API performance by caching responses and reducing repeated external API calls.

It shows both:
- Manual Redis caching approach
- Reusable caching helper function (`getOrSetCache`)

This project helps understand real-world caching strategies used in scalable backend systems.

---

## 🚀 What This Project Does

When a user requests data:

### 🟥 First Request (Cache MISS)
- Data is NOT available in Redis
- External API is called
- Response is stored in Redis cache
- Data is returned to user

### 🟩 Next Requests (Cache HIT)
- Data is found in Redis
- Response is returned directly from cache
- External API is NOT called (faster response)

---

## 🛠️ Tech Stack

- Node.js
- Express.js
- Redis
- Axios
- CORS

---

## 📦 Installation & Setup

### 1. Install dependencies
```bash
npm install express, axios, cors, redis
```

### 2. Start Redis Server
Open another wsl terminal and run the follow command to make sure your redis server is running

```bash
redis-server
```

### 3. Run the Application

```bash
node index.js
```

Server will start at:
```bash
http://localhost:5000
```

## 📡 API Endpoints

### 1. Health Check

**GET** `/`

#### Response

```json
{
  "message": "server is running"
}
```

### 2. Get Photos (Manual Redis Cache)

**GET** `/photos-redis?albumId=1`

#### Behavior

- Checks Redis cache first  
- If data exists → returns cached response  
- If not → fetches data from external API  
- Stores the response in Redis for future requests  
  

  ### 3. Get Photos (Reusable Cache Helper)

**GET** `/photos?albumId=1`

#### Behavior

- Uses a reusable caching function `getOrSetCache()`
- Checks Redis for existing cached data
- If cache hit → returns cached response
- If cache miss → fetches data from external API
- Stores the fetched data in Redis with expiration time (1 hour)


## 🧠 Caching Strategy

This project uses Redis to improve API performance by reducing repeated external API calls.

### Visual Comparison

#### Without Cache (Cache Miss Flow)
![Without Cache](./images/cache-miss.png)
With a cache miss, the request takes longer to complete because data is fetched from the external API. In this case, the response time was **567 ms**.

#### With Cache (Cache Hit Flow)
![With Cache](./images/cache-hit.png)
With a cache hit, the data is served directly from Redis, making the response much faster. In this case, the response time was **4 ms**, which is a significant improvement.

### Key Pattern

Each cached entry is stored using a unique key based on query parameters:

```text
photos?albumId=<id>
```

## ⚙️ Project Structure

The project follows a simple Express.js structure:

```text
.
├── index.js        # Main server file (Express + Redis logic)
├── package.json    # Project dependencies and scripts
└── README.md       # Project documentation
```


## 📌 Notes

- Make sure Redis server is running before starting the application
- if your finding it difficult to make redis run in your window which further requires you to install wsl i recommend this following [link](https://learn.microsoft.com/en-us/windows/wsl/install)
- This project uses `jsonplaceholder.typicode.com` as a mock API
- Caching helps reduce API calls and improves response time
- Useful for learning backend caching strategies with Redis

---

## 👍 Done

That’s it! The server is ready with Redis caching.
Happy coding! <3

---

