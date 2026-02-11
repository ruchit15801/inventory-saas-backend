# Backend Architecture Documentation

## Multi-Tenant Inventory Management System - Backend

### Table of Contents
1. [Multi-Tenancy Approach](#multi-tenancy-approach)
2. [MongoDB Schema Design](#mongodb-schema-design)
3. [Variant Modeling](#variant-modeling)
4. [Concurrency Handling](#concurrency-handling)
5. [Indexing Strategy](#indexing-strategy)
6. [Performance Optimizations](#performance-optimizations)
7. [API Design](#api-design)
8. [Authentication & Authorization](#authentication--authorization)
9. [Real-time Updates (Socket.io)](#real-time-updates-socketio)
10. [Trade-offs & Scalability](#trade-offs--scalability)

---

## Multi-Tenancy Approach

### Row-Level Multi-Tenancy

This backend implements **Row-Level Multi-Tenancy** (Shared Database, Separate Schemas). Every document in every collection includes a `tenantId` field that identifies which tenant owns the data.

### Why Row-Level Multi-Tenancy?

#### Pros:
1. **Cost Efficiency**: Single database instance serves all tenants, reducing infrastructure costs
2. **Simplified Operations**: One database to manage, backup, and maintain
3. **Easy Cross-Tenant Analytics**: Can aggregate data across tenants for platform-level insights (if needed)
4. **Rapid Tenant Onboarding**: New tenants can be added instantly without provisioning new infrastructure
5. **Schema Evolution**: Database schema changes apply to all tenants simultaneously
6. **Resource Sharing**: Better utilization of database resources

#### Cons:
1. **Data Isolation Risk**: Requires strict enforcement of tenant filtering in all queries
2. **Performance Concerns**: Large tenants can impact performance for others (mitigated by indexing)
3. **Compliance Challenges**: Some regulations may require physical data separation
4. **Scaling Limitations**: Harder to scale individual tenants independently

### Implementation Details

- **Tenant Resolution**: Tenant ID is extracted from the JWT token after authentication
- **Query Filtering**: Every database query MUST include `tenantId` in the filter
- **Middleware Enforcement**: Authentication middleware automatically sets `req.tenantId` from the user's token
- **No Cross-Tenant Access**: Application logic prevents any cross-tenant data access

---

## MongoDB Schema Design

### Core Collections

#### 1. Tenant
```javascript
{
  name: String,
  domain: String (optional),
  isActive: Boolean,
  timestamps
}
```
- Root entity for multi-tenancy
- Each tenant is completely isolated

#### 2. User
```javascript
{
  name: String,
  email: String (unique per tenant),
  password: String (hashed with bcrypt),
  role: Enum ['Owner', 'Manager', 'Staff'],
  tenantId: ObjectId (indexed),
  isActive: Boolean,
  timestamps
}
```
- **Index**: `{ tenantId: 1, email: 1 }` - Unique email per tenant
- Users are scoped to a single tenant
- Password hashed with bcrypt (12 rounds)

#### 3. Product
```javascript
{
  name: String,
  description: String,
  category: String,
  tenantId: ObjectId (indexed),
  isActive: Boolean,
  timestamps
}
```
- Base product information
- **Index**: `{ tenantId: 1, name: 1 }` - Fast tenant-scoped searches

#### 4. ProductVariant
```javascript
{
  productId: ObjectId (indexed),
  sku: String,
  attributes: Map<String, String>,
  stock: Number (min: 0),
  price: Number (min: 0),
  minimumStock: Number (min: 0),
  tenantId: ObjectId (indexed),
  isActive: Boolean,
  timestamps
}
```
- **Indexes**:
  - `{ tenantId: 1, sku: 1 }` - Unique SKU per tenant
  - `{ tenantId: 1, productId: 1 }` - Fast product variant lookups
- SKU-level inventory tracking
- Attributes stored as Map for flexibility

#### 5. StockMovement
```javascript
{
  variantId: ObjectId (indexed),
  type: Enum ['purchase', 'sale', 'return', 'adjustment', 'cancellation'],
  quantity: Number,
  beforeStock: Number,
  afterStock: Number,
  referenceId: ObjectId (optional),
  referenceType: Enum ['Order', 'PurchaseOrder', 'Adjustment'],
  notes: String,
  tenantId: ObjectId (indexed),
  timestamps
}
```
- **Indexes**:
  - `{ tenantId: 1, createdAt: -1 }` - Time-based queries
  - `{ tenantId: 1, variantId: 1, createdAt: -1 }` - Variant history
- Complete audit trail of all stock changes
- Immutable records for compliance

#### 6. Order
```javascript
{
  orderNumber: String (unique),
  items: [{
    variantId: ObjectId,
    quantity: Number,
    fulfilledQuantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: Enum ['Pending', 'Partially Fulfilled', 'Fulfilled', 'Cancelled'],
  customerName: String,
  customerEmail: String,
  tenantId: ObjectId (indexed),
  timestamps
}
```
- **Indexes**:
  - `{ tenantId: 1, createdAt: -1 }` - Recent orders
  - `{ tenantId: 1, status: 1 }` - Status filtering
- Supports partial fulfillment
- Order number generated uniquely

#### 7. Supplier
```javascript
{
  name: String,
  contactName: String,
  email: String,
  phone: String,
  address: String,
  pricing: [{
    variantId: ObjectId,
    price: Number
  }],
  tenantId: ObjectId (indexed),
  isActive: Boolean,
  timestamps
}
```
- **Index**: `{ tenantId: 1, name: 1 }` - Supplier lookup
- Optional pricing per variant

#### 8. PurchaseOrder
```javascript
{
  supplierId: ObjectId (indexed),
  status: Enum ['Draft', 'Sent', 'Confirmed', 'Received'],
  items: [{
    variantId: ObjectId,
    quantity: Number,
    expectedPrice: Number,
    receivedQuantity: Number,
    actualPrice: Number
  }],
  totalAmount: Number,
  notes: String,
  tenantId: ObjectId (indexed),
  timestamps
}
```
- **Indexes**:
  - `{ tenantId: 1, createdAt: -1 }` - Recent POs
  - `{ tenantId: 1, status: 1 }` - Status filtering
- Supports partial deliveries
- Tracks price variance

### Schema Design Principles

1. **Tenant Isolation**: Every collection includes `tenantId`
2. **Referential Integrity**: Foreign keys reference tenant-scoped documents
3. **Audit Trail**: StockMovement provides complete history
4. **Flexibility**: Attributes stored as Map for variant flexibility
5. **Performance**: Strategic indexing on tenantId + common query fields

---

## Variant Modeling

### Two-Level Product Structure

The system uses a **Product → ProductVariant** hierarchy:

- **Product**: Base information (name, description, category)
- **ProductVariant**: SKU-level details (attributes, stock, price)

### Example Structure

```
Product: T-Shirt
├── Variant 1: SKU=TSHIRT-S-RED, Size=S, Color=Red, Stock=50
├── Variant 2: SKU=TSHIRT-M-BLUE, Size=M, Color=Blue, Stock=30
└── Variant 3: SKU=TSHIRT-L-BLACK, Size=L, Color=Black, Stock=5
```

### Why This Approach?

1. **Flexibility**: Attributes stored as Map allow any combination
2. **Stock Tracking**: Stock tracked at SKU level (most granular)
3. **Pricing**: Different prices per variant if needed
4. **Scalability**: Can handle complex product structures

### Attributes Storage

Attributes are stored as a MongoDB Map:
```javascript
attributes: {
  "size": "M",
  "color": "Blue",
  "material": "Cotton"  // Can add more dynamically
}
```

This allows:
- Dynamic attribute addition
- No schema changes for new attributes
- Easy querying and filtering

---

## Concurrency Handling

### Problem Statement

When multiple users attempt to:
- Order the same last item simultaneously
- Adjust stock concurrently
- Receive purchase orders at the same time

We must prevent:
- Negative stock
- Lost updates
- Race conditions

### Solution: MongoDB Transactions

All stock-modifying operations use **MongoDB Transactions** with session-based isolation.

### Implementation Pattern

```javascript
const session = await mongoose.startSession();
session.startTransaction();

try {
  // 1. Lock the variant document
  const variant = await ProductVariant.findOne({ _id, tenantId }).session(session);
  
  // 2. Validate stock availability
  if (variant.stock < quantity) {
    throw new Error('Insufficient stock');
  }
  
  // 3. Update stock atomically
  await ProductVariant.updateOne(
    { _id, tenantId },
    { $set: { stock: newStock } },
    { session }
  );
  
  // 4. Create movement record
  await StockMovement.create([{ ... }], { session });
  
  // 5. Commit transaction
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

### Atomic Operations

1. **Stock Updates**: Use `updateOne` with session for atomicity
2. **Conditional Checks**: Verify stock before updating
3. **Movement Records**: Created in same transaction
4. **Order Creation**: Stock deduction happens atomically

### Indexing for Concurrency

- **Compound Index**: `{ tenantId: 1, sku: 1 }` on ProductVariant
  - Ensures fast lookups during transactions
  - Reduces lock contention

### Race Condition Prevention

1. **Session Isolation**: Each transaction sees consistent snapshot
2. **Document-Level Locking**: MongoDB locks documents during write
3. **Optimistic Concurrency**: Check stock before update
4. **Error Handling**: Rollback on any failure

---

## Indexing Strategy

### Primary Indexes

#### Tenant-Based Queries (All Collections)
```javascript
{ tenantId: 1 }
```
- Every collection has this as primary index
- Enables fast tenant-scoped queries

#### Compound Indexes

1. **User**: `{ tenantId: 1, email: 1 }` (unique)
   - Fast user lookup per tenant
   - Enforces unique email per tenant

2. **ProductVariant**: 
   - `{ tenantId: 1, sku: 1 }` (unique)
   - `{ tenantId: 1, productId: 1 }`
   - Fast SKU lookup and product variant listing

3. **StockMovement**:
   - `{ tenantId: 1, createdAt: -1 }`
   - `{ tenantId: 1, variantId: 1, createdAt: -1 }`
   - Optimized for time-based and variant-specific queries

4. **Order**:
   - `{ tenantId: 1, createdAt: -1 }`
   - `{ tenantId: 1, status: 1 }`
   - Fast order listing and filtering

5. **PurchaseOrder**:
   - `{ tenantId: 1, createdAt: -1 }`
   - `{ tenantId: 1, status: 1 }`
   - Similar to orders

### Index Selection Strategy

1. **Tenant-First**: All indexes start with `tenantId` for isolation
2. **Query Patterns**: Indexes match common query patterns
3. **Write Performance**: Balance between read and write performance
4. **Coverage**: Compound indexes cover multiple query types

---

## Performance Optimizations

### Dashboard API Optimization

The dashboard API must load in <2 seconds with 10,000+ products.

#### Strategies Used:

1. **Aggregation Pipelines**
   ```javascript
   // Top selling products
   Order.aggregate([
     { $match: { tenantId, status: 'Fulfilled', createdAt: { $gte: thirtyDaysAgo } } },
     { $unwind: '$items' },
     { $group: { _id: '$items.variantId', totalQuantity: { $sum: '$items.quantity' } } },
     { $sort: { totalQuantity: -1 } },
     { $limit: 5 }
   ])
   ```
   - Runs in database (faster than application-level processing)
   - Uses indexes efficiently

2. **Indexed Queries**
   - All queries use indexed fields
   - Compound indexes support efficient filtering

3. **Selective Population**
   - Only populate necessary fields
   - Avoid deep population chains

4. **Smart Low Stock Calculation**
   - Calculate pending PO quantities in single query
   - Limit results to top 10 low stock items

5. **Time-Based Filtering**
   - Use indexed `createdAt` for date ranges
   - Limit aggregation to relevant time windows

### Query Optimization Techniques

1. **Projection**: Select only needed fields
2. **Limit**: Always limit result sets
3. **Skip with Care**: Use cursor-based pagination for large datasets
4. **Batch Operations**: Use `bulkWrite` for multiple updates

---

## API Design

### RESTful API Structure

Base URL: `/api`

#### Authentication
- `POST /auth/register` - Register new user (creates tenant if needed)
- `POST /auth/login` - Login and get JWT token

#### Tenants
- `POST /tenants` - Create tenant
- `GET /tenants/me` - Get current tenant (protected)

#### Users
- `POST /users` - Create user (Owner/Manager only)
- `GET /users` - List users (Owner/Manager only)
- `PATCH /users/:id` - Update user (Owner/Manager only)

#### Products
- `POST /products` - Create product (Owner/Manager only)
- `GET /products` - List products
- `PATCH /products/:id` - Update product (Owner/Manager only)

#### Variants
- `POST /variants` - Create variant (Owner/Manager only)
- `GET /variants` - List variants
- `PATCH /variants/:id` - Update variant (Owner/Manager only)

#### Stock
- `POST /stock/adjust` - Adjust stock (Owner/Manager only)
- `GET /stock/movements` - Get stock movements

#### Orders
- `POST /orders` - Create order
- `GET /orders` - List orders
- `PATCH /orders/:id/cancel` - Cancel order
- `PATCH /orders/:id/fulfill` - Fulfill order (supports partial)

#### Suppliers
- `POST /suppliers` - Create supplier (Owner/Manager only)
- `GET /suppliers` - List suppliers

#### Purchase Orders
- `POST /purchase-orders` - Create PO (Owner/Manager only)
- `GET /purchase-orders` - List POs
- `PATCH /purchase-orders/:id/receive` - Receive PO (Owner/Manager only)

#### Dashboard
- `GET /dashboard/summary` - Get dashboard summary

### API Features

- **Input Validation**: express-validator on all endpoints
- **Error Handling**: Consistent error response format
- **HTTP Status Codes**: Proper status codes (200, 201, 400, 401, 403, 404, 500)
- **Response Format**: Consistent JSON response structure

---

## Authentication & Authorization

### JWT Authentication

- **Token Generation**: JWT with user ID and expiration
- **Token Storage**: Client-side (localStorage)
- **Token Validation**: Middleware validates token on protected routes
- **Token Expiration**: Configurable via `JWT_EXPIRES_IN` (default: 7 days)

### Role-Based Access Control

#### Roles:
1. **Owner**: Full access to all features
2. **Manager**: Can manage inventory, orders, suppliers, users (Manager/Staff only)
3. **Staff**: Read access + can create orders

#### Authorization Middleware:
```javascript
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized`
      });
    }
    next();
  };
};
```

### Tenant Isolation

- Every request automatically filters by `req.tenantId`
- No cross-tenant data access possible
- Tenant ID extracted from JWT token

---

## Real-time Updates (Socket.io)

### Implementation

1. **Server Setup**: Socket.io server initialized with HTTP server
2. **Authentication**: JWT-based authentication for Socket.io connections
3. **Tenant Rooms**: Users join tenant-specific rooms (`tenant:${tenantId}`)
4. **Stock Updates**: Real-time events emitted on stock changes

### Event Flow

```javascript
// On stock update
global.io.to(`tenant:${tenantId}`).emit('stock-updated', {
  variantId: variantId.toString(),
  variant: updatedVariant,
  movement: { type, quantity, beforeStock, afterStock }
});
```

### Security

- JWT authentication required for Socket.io connections
- Tenant isolation via rooms
- Only users from same tenant receive updates

---

## Trade-offs & Scalability

### Current Limitations

1. **Single Database**: All tenants share one database
   - Mitigation: Proper indexing and query optimization
   - Future: Sharding or database-per-tenant for large tenants

2. **No Horizontal Scaling**: Application runs on single instance
   - Future: Load balancer + multiple app instances

3. **File Storage**: No file upload handling
   - Future: Integrate S3 or similar for product images

### Scalability Paths

#### Short Term (1-10 tenants, <100K products)
- Current architecture sufficient
- Optimize queries and indexes
- Add caching layer

#### Medium Term (10-100 tenants, <1M products)
- Implement database sharding by tenantId
- Add read replicas for reporting
- Implement Redis caching
- Add CDN for static assets

#### Long Term (100+ tenants, 1M+ products)
- Consider database-per-tenant for enterprise customers
- Microservices architecture
- Event-driven architecture for stock updates
- Separate read/write databases
- Implement search engine (Elasticsearch) for products

### Performance Benchmarks

Target metrics:
- Dashboard API: <2 seconds (10K+ products) ✅
- Product listing: <500ms (1K products)
- Order creation: <1 second
- Stock adjustment: <500ms

### Security Considerations

1. **Tenant Isolation**: Critical - enforced at application level
2. **Input Validation**: express-validator on all endpoints
3. **Authentication**: JWT with secure secret
4. **Authorization**: Role-based access control
5. **Data Encryption**: At-rest encryption (MongoDB Atlas)
6. **Transport Security**: HTTPS in production

---

## Conclusion

This backend architecture provides a solid foundation for a multi-tenant inventory management system. The row-level multi-tenancy approach balances cost, complexity, and performance for most use cases. As the system scales, the identified optimization paths can be implemented incrementally.

The use of MongoDB transactions ensures data integrity, while strategic indexing maintains query performance. The variant modeling approach provides flexibility for diverse product catalogs.

Future enhancements should focus on horizontal scaling, caching, and real-time features as the user base grows.
