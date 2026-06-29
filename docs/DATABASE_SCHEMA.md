# Database Schema

Database: **Supabase PostgreSQL** via **Prisma ORM**

---

## Entity Relationship Overview

```
users ──────── profiles
  │
  ├──────────── orders ──── order_items ──── services
  │                │
  │           order_files
  │
  ├──────────── reviews ──────────────────── services
  │
  ├──────────── notifications
  │
  ├──────────── support_tickets ──── ticket_messages
  │
  ├──────────── wishlists ────────────────── services
  │
  └──────────── activity_logs

services ───── categories
     └──────── service_files

blog_posts ─── users (author)

portfolio ───── categories

coupons

settings

roles ──────── permissions ──── role_permissions
```

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ─────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────

enum Role {
  GUEST
  CUSTOMER
  ADMIN
  SUPER_ADMIN
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  WAITING_FOR_CLIENT
  COMPLETED
  CANCELLED
  REFUNDED
}

enum TicketStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
}

enum NotificationType {
  ORDER_UPDATE
  SUPPORT_REPLY
  ANNOUNCEMENT
  SYSTEM
  REVIEW_REQUEST
}

// ─────────────────────────────────────────
// USERS & AUTH
// ─────────────────────────────────────────

model User {
  id            String   @id @default(uuid())
  email         String   @unique
  role          Role     @default(CUSTOMER)
  emailVerified Boolean  @default(false)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  profile        Profile?
  orders         Order[]
  reviews        Review[]
  notifications  Notification[]
  tickets        SupportTicket[]
  ticketMessages TicketMessage[]
  wishlists      Wishlist[]
  activityLogs   ActivityLog[]
  blogPosts      BlogPost[]

  @@map("users")
}

model Profile {
  id          String   @id @default(uuid())
  userId      String   @unique
  firstName   String
  lastName    String
  phone       String?
  avatarUrl   String?
  address     String?
  city        String?
  country     String?
  bio         String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("profiles")
}

// ─────────────────────────────────────────
// SERVICES & CATEGORIES
// ─────────────────────────────────────────

model Category {
  id          String    @id @default(uuid())
  name        String    @unique
  slug        String    @unique
  description String?
  iconUrl     String?
  sortOrder   Int       @default(0)
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  services  Service[]
  portfolio Portfolio[]

  @@map("categories")
}

model Service {
  id              String   @id @default(uuid())
  categoryId      String
  name            String
  slug            String   @unique
  shortDescription String
  description     String
  price           Decimal  @db.Decimal(10, 2)
  discountPrice   Decimal? @db.Decimal(10, 2)
  deliveryDays    Int      @default(3)
  thumbnailUrl    String?
  isActive        Boolean  @default(true)
  isFeatured      Boolean  @default(false)
  requiresFiles   Boolean  @default(false)
  sortOrder       Int      @default(0)
  metaTitle       String?
  metaDescription String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  category   Category      @relation(fields: [categoryId], references: [id])
  orderItems OrderItem[]
  reviews    Review[]
  wishlists  Wishlist[]
  files      ServiceFile[]

  @@map("services")
}

model ServiceFile {
  id        String   @id @default(uuid())
  serviceId String
  name      String
  url       String
  createdAt DateTime @default(now())

  service Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)

  @@map("service_files")
}

// ─────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────

model Order {
  id          String      @id @default(uuid())
  userId      String
  orderNumber String      @unique
  status      OrderStatus @default(PENDING)
  totalAmount Decimal     @db.Decimal(10, 2)
  couponId    String?
  discount    Decimal?    @db.Decimal(10, 2)
  notes       String?
  adminNotes  String?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  user      User        @relation(fields: [userId], references: [id])
  coupon    Coupon?     @relation(fields: [couponId], references: [id])
  items     OrderItem[]
  files     OrderFile[]
  payment   Payment?

  @@map("orders")
}

model OrderItem {
  id        String  @id @default(uuid())
  orderId   String
  serviceId String
  quantity  Int     @default(1)
  price     Decimal @db.Decimal(10, 2)
  notes     String?

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  service Service @relation(fields: [serviceId], references: [id])

  @@map("order_items")
}

model OrderFile {
  id        String   @id @default(uuid())
  orderId   String
  name      String
  url       String
  uploadedBy String  // 'customer' | 'admin'
  createdAt DateTime @default(now())

  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)

  @@map("order_files")
}

// ─────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────

model Payment {
  id              String   @id @default(uuid())
  orderId         String   @unique
  amount          Decimal  @db.Decimal(10, 2)
  method          String   // 'manual', 'stripe' (future)
  status          String   // 'pending', 'paid', 'failed', 'refunded'
  transactionRef  String?
  paidAt          DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  order Order @relation(fields: [orderId], references: [id])

  @@map("payments")
}

// ─────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────

model Review {
  id        String   @id @default(uuid())
  userId    String
  serviceId String
  rating    Int      // 1–5
  comment   String?
  isVisible Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user    User    @relation(fields: [userId], references: [id])
  service Service @relation(fields: [serviceId], references: [id])

  @@unique([userId, serviceId])
  @@map("reviews")
}

// ─────────────────────────────────────────
// PORTFOLIO
// ─────────────────────────────────────────

model Portfolio {
  id          String   @id @default(uuid())
  categoryId  String?
  title       String
  description String?
  imageUrl    String
  projectUrl  String?
  tags        String[]
  isFeatured  Boolean  @default(false)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  category Category? @relation(fields: [categoryId], references: [id])

  @@map("portfolio")
}

// ─────────────────────────────────────────
// TESTIMONIALS
// ─────────────────────────────────────────

model Testimonial {
  id         String   @id @default(uuid())
  name       String
  role       String?
  company    String?
  avatarUrl  String?
  content    String
  rating     Int      @default(5)
  isVisible  Boolean  @default(true)
  sortOrder  Int      @default(0)
  createdAt  DateTime @default(now())

  @@map("testimonials")
}

// ─────────────────────────────────────────
// BLOG
// ─────────────────────────────────────────

model BlogPost {
  id              String   @id @default(uuid())
  authorId        String
  title           String
  slug            String   @unique
  excerpt         String?
  content         String
  coverImageUrl   String?
  tags            String[]
  isPublished     Boolean  @default(false)
  publishedAt     DateTime?
  metaTitle       String?
  metaDescription String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  author User @relation(fields: [authorId], references: [id])

  @@map("blog_posts")
}

// ─────────────────────────────────────────
// COUPONS
// ─────────────────────────────────────────

model Coupon {
  id            String    @id @default(uuid())
  code          String    @unique
  description   String?
  discountType  String    // 'percentage' | 'fixed'
  discountValue Decimal   @db.Decimal(10, 2)
  minOrderValue Decimal?  @db.Decimal(10, 2)
  usageLimit    Int?
  usedCount     Int       @default(0)
  isActive      Boolean   @default(true)
  expiresAt     DateTime?
  createdAt     DateTime  @default(now())

  orders Order[]

  @@map("coupons")
}

// ─────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────

model Notification {
  id        String           @id @default(uuid())
  userId    String
  type      NotificationType
  title     String
  message   String
  isRead    Boolean          @default(false)
  link      String?
  createdAt DateTime         @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("notifications")
}

// ─────────────────────────────────────────
// SUPPORT TICKETS
// ─────────────────────────────────────────

model SupportTicket {
  id        String       @id @default(uuid())
  userId    String
  subject   String
  status    TicketStatus @default(OPEN)
  priority  String       @default("normal") // 'low' | 'normal' | 'high' | 'urgent'
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt

  user     User            @relation(fields: [userId], references: [id])
  messages TicketMessage[]

  @@map("support_tickets")
}

model TicketMessage {
  id        String   @id @default(uuid())
  ticketId  String
  senderId  String
  message   String
  fileUrl   String?
  createdAt DateTime @default(now())

  ticket SupportTicket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  sender User          @relation(fields: [senderId], references: [id])

  @@map("ticket_messages")
}

// ─────────────────────────────────────────
// WISHLIST
// ─────────────────────────────────────────

model Wishlist {
  id        String   @id @default(uuid())
  userId    String
  serviceId String
  createdAt DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  service Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)

  @@unique([userId, serviceId])
  @@map("wishlists")
}

// ─────────────────────────────────────────
// ACTIVITY LOGS
// ─────────────────────────────────────────

model ActivityLog {
  id        String   @id @default(uuid())
  userId    String?
  action    String
  entity    String?  // 'order', 'service', 'user', etc.
  entityId  String?
  metadata  Json?
  ipAddress String?
  createdAt DateTime @default(now())

  user User? @relation(fields: [userId], references: [id])

  @@map("activity_logs")
}

// ─────────────────────────────────────────
// SETTINGS
// ─────────────────────────────────────────

model Setting {
  id        String   @id @default(uuid())
  key       String   @unique
  value     String
  group     String   @default("general")
  updatedAt DateTime @updatedAt

  @@map("settings")
}

// ─────────────────────────────────────────
// ANNOUNCEMENTS
// ─────────────────────────────────────────

model Announcement {
  id        String    @id @default(uuid())
  title     String
  message   String
  type      String    @default("info") // 'info' | 'warning' | 'success'
  isActive  Boolean   @default(true)
  expiresAt DateTime?
  createdAt DateTime  @default(now())

  @@map("announcements")
}

// ─────────────────────────────────────────
// FAQs
// ─────────────────────────────────────────

model FAQ {
  id        String   @id @default(uuid())
  question  String
  answer    String
  category  String?
  sortOrder Int      @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())

  @@map("faqs")
}
```

---

## Indexes to Add (Performance)

```sql
-- Fast order lookups
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Service browsing
CREATE INDEX idx_services_category_id ON services(category_id);
CREATE INDEX idx_services_is_active ON services(is_active);
CREATE INDEX idx_services_is_featured ON services(is_featured);

-- Full-text search on services
CREATE INDEX idx_services_search ON services USING gin(to_tsvector('english', name || ' ' || description));

-- Blog
CREATE INDEX idx_blog_posts_published ON blog_posts(is_published, published_at DESC);

-- Notifications
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);

-- Activity logs
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
```

---

## Seed Data Categories

```
Website Development
School Management Systems
Graphic Design
AI & Productivity
Business Branding
Hardware
eSIM & Mobile
Digital Subscriptions
Social Media
Accounts & Numbers
Cloud & Software
```
