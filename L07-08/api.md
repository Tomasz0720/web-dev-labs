# API Documentation

## Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/v1/users` | Retrieve a list of users |
| POST | `/v1/data` | Submit new project data |

## Authentication Example
Use the following header to authenticate your requests:

```js
const apiKey = 'YOUR_SECRET_KEY';
fetch('[https://api.paperbeam.com/v1/data](https://api.paperbeam.com/v1/data)', {
  headers: { 'Authorization': `Bearer ${apiKey}` }
});