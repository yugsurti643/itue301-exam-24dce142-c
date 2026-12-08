# SwiftParcel Viva Guide

## React components
Components are reusable JSX functions with a specific responsibility. Example: `ParcelCard` displays one parcel.

## Props
Props are values passed from a parent to a child. `ParcelCard` receives tracking ID, destination, weight, service, status, charge and cancel callback.

## useState
`useState` stores a value that can change and triggers a re-render. Booking page fields are controlled with `useState`.

## useEffect
`useEffect` performs work after render. `MyParcelsPage` uses it to fetch parcels once with the JWT.

## Context API
Context shares auth data without prop drilling. `AuthContext` maintains customer, token and role and exposes login/logout.

## React Router
BrowserRouter and Route implement navigation URLs. Link performs declarative navigation.

## Protected routes
`ProtectedRoute` checks for a token. The agent route additionally checks the `agent` role.

## Lazy loading
`React.lazy` separates AgentPanel into a JavaScript chunk. `Suspense` renders the fallback until it loads.

## Express routing
Router objects map HTTP methods and URL paths to controller functions.

## Middleware
Middleware runs between request arrival and the final response. The project applies logging and JSON parsing globally.

## JWT
JWT is a signed token containing id and role. The auth guard verifies it and returns 401 for missing or invalid tokens.

## bcrypt
bcrypt creates salted password hashes and safely compares passwords during login.

## Mongoose schemas
Schemas define fields, types, validation and timestamps for MongoDB documents.

## References and populate
Parcel stores Hub and Customer ObjectIds. `populate('originHubId', 'name city')` replaces the Hub id with selected hub fields.

## Compound indexes
`{ customerId: 1, createdAt: -1 }` supports efficient owner-and-newest-first parcel queries.

## Cache TTL
Node-cache stores hubs for 60 seconds under `hubs:all`.

## Cache invalidation
Changing a hub deletes `hubs:all`. The next GET must query MongoDB again and show `X-Cache: MISS`.

## EventEmitter
The shared EventEmitter emits `parcel-booked`; listeners perform SMS-style asynchronous work.

## Asynchronous processing
The 201 response is sent without awaiting the two-second notification, while the listener continues in the background.

## Richardson Maturity Model
This project is REST maturity Level 2 because it uses resource paths, HTTP verbs and status codes. It has not implemented hypermedia controls.

## Stateless architecture
The backend does not store login sessions. The signed JWT carries the identity used on each request.

## Practical viva questions

**Q: Why does registration ignore role from the client?**  
A: Security: the server forces every registration to customer.

**Q: Where is live parcel pricing calculated?**  
A: Standard and express charges are also calculated on the server. The frontend estimate is derived during rendering.

**Q: What is the strict ParcelCard contract?**  
A: It receives the six named parcel props and calls `onCancel(trackingId)` only when a booked parcel is cancelled.

**Q: Why is 401 handled by logout/redirect?**  
A: It prevents an expired or invalid session from displaying protected data.

**Q: What does filter do?**  
A: It filters the already fetched React array and does not call another API.

**Q: Why only booked parcels cancel?**  
A: The cancellation business rule prevents changing parcels that are already moving or complete.

**Q: What status transitions are valid?**  
A: booked -> in-transit -> out-for-delivery -> delivered.

**Q: Why does updateStatus require agent/admin?**  
A: Only operational staff should advance logistics states.

**Q: How are MongoDB validation, duplicate key and cast errors handled?**  
A: Middleware maps them to HTTP 400, 409 and 400 with structured JSON.

**Q: Why separate middleware files?**  
A: Separation makes logger, authentication, authorization and parcel validation easier to test and reuse.
