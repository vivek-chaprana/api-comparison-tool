# Example API Configurations

These are example configurations you can use to test the API Compare Tool.

## Public APIs for Testing

### Example 1: JSONPlaceholder - Get Users

```json
{
  "name": "JSONPlaceholder Users",
  "url": "https://jsonplaceholder.typicode.com/users",
  "method": "GET",
  "headers": {},
  "body": null
}
```

### Example 2: JSONPlaceholder - Get Posts

```json
{
  "name": "JSONPlaceholder Posts",
  "url": "https://jsonplaceholder.typicode.com/posts",
  "method": "GET",
  "headers": {},
  "body": null
}
```

### Example 3: REQ|RES API - List Users

```json
{
  "name": "ReqRes Users",
  "url": "https://reqres.in/api/users?page=1",
  "method": "GET",
  "headers": {},
  "body": null
}
```

### Example 4: POST Request

```json
{
  "name": "JSONPlaceholder Create Post",
  "url": "https://jsonplaceholder.typicode.com/posts",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "title": "Test Post",
    "body": "This is a test post",
    "userId": 1
  }
}
```

## Recommended Test Configurations

### Quick Test (Development)
```json
{
  "iterations": 10,
  "concurrency": 5,
  "timeout": 10000
}
```

### Standard Test
```json
{
  "iterations": 50,
  "concurrency": 10,
  "timeout": 10000
}
```

### Comprehensive Test
```json
{
  "iterations": 100,
  "concurrency": 10,
  "timeout": 15000
}
```

### Load Test
```json
{
  "iterations": 500,
  "concurrency": 25,
  "timeout": 20000
}
```

## Full Example Configuration

Copy this into the UI to compare three APIs:

**API 1:**
- Name: `JSONPlaceholder Users`
- URL: `https://jsonplaceholder.typicode.com/users`
- Method: `GET`
- Headers: (leave empty)
- Body: (leave empty)

**API 2:**
- Name: `JSONPlaceholder Posts`
- URL: `https://jsonplaceholder.typicode.com/posts`
- Method: `GET`
- Headers: (leave empty)
- Body: (leave empty)

**API 3:**
- Name: `ReqRes Users`
- URL: `https://reqres.in/api/users?page=1`
- Method: `GET`
- Headers: (leave empty)
- Body: (leave empty)

**Test Configuration:**
- Iterations: `50`
- Concurrency: `10`
- Timeout: `10000`

## With Authentication

### Example with Bearer Token

```json
{
  "name": "Protected API",
  "url": "https://api.example.com/protected/endpoint",
  "method": "GET",
  "headers": {
    "Authorization": "Bearer your-api-token-here",
    "Content-Type": "application/json"
  },
  "body": null
}
```

### Example with API Key

```json
{
  "name": "API with Key",
  "url": "https://api.example.com/data",
  "method": "GET",
  "headers": {
    "X-API-Key": "your-api-key-here",
    "Accept": "application/json"
  },
  "body": null
}
```

## Complex POST Example

```json
{
  "name": "Create User",
  "url": "https://reqres.in/api/users",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json",
    "Accept": "application/json"
  },
  "body": {
    "name": "John Doe",
    "job": "Software Engineer",
    "email": "john@example.com"
  }
}
```

## GraphQL Example

```json
{
  "name": "GraphQL API",
  "url": "https://api.example.com/graphql",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "query": "{ users { id name email } }"
  }
}
```

## Testing Local APIs

```json
{
  "name": "Local API",
  "url": "http://localhost:8080/api/endpoint",
  "method": "GET",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": null
}
```

## Notes

- All public APIs mentioned are free to use
- No authentication required for example APIs
- JSONPlaceholder is a fake REST API for testing
- ReqRes is a hosted REST API for testing
- Always respect API rate limits when testing
