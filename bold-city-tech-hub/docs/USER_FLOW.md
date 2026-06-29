# User Flow

All flows for the **Customer** role.

---

## Flow 1: Discovery → Registration

```
[Home Page]
  ↓ Browses hero, features, services preview
[Services Page]
  ↓ Clicks a service category or searches
[Service Detail Page]
  ↓ Reads description, price, delivery time
  ↓ Clicks "Order Now" / "Add to Wishlist"
[If not logged in → /login]
  ↓ "Don't have an account? Register"
[/register]
  ↓ Fills form → email verified
[/dashboard]
```

---

## Flow 2: Placing an Order

```
[Service Detail Page]
  ↓ Clicks "Order Now"
[Order Form (same page or modal)]
  ↓ Selects quantity
  ↓ Enters notes / requirements
  ↓ Uploads required files (if service.requiresFiles)
  ↓ Enters coupon code (optional)
  ↓ Reviews order summary
  ↓ Clicks "Place Order"
[Server Action: createOrder()]
  ↓ Creates Order + OrderItems in DB
  ↓ Creates Notification for customer + admin
  ↓ Sends confirmation email
[/dashboard/orders/[orderId]]
  ↓ Order confirmation + status: PENDING
```

---

## Flow 3: Order Tracking

```
[/dashboard/orders]
  ↓ Lists all orders with status badges
  ↓ Clicks on an order
[/dashboard/orders/[orderId]]
  ↓ Full order detail:
     - Status timeline
     - Order items
     - Uploaded files
     - Admin notes
     - Payment info
  ↓ If status = WAITING_FOR_CLIENT:
     → Upload additional files
  ↓ If status = COMPLETED:
     → Download delivered files
     → "Leave a Review" CTA
```

---

## Order Status Timeline (Customer View)

```
● PENDING       → Order received, awaiting confirmation
● CONFIRMED     → Admin confirmed, work starting soon
● PROCESSING    → Work in progress
● WAITING       → Admin needs something from you
● COMPLETED     → Done! Files ready to download
● CANCELLED     → Order was cancelled
● REFUNDED      → Refund processed
```

---

## Flow 4: Profile Management

```
[/dashboard/profile]
  ↓ View current profile
  ↓ Edit: firstName, lastName, phone, address, city, country, bio
  ↓ Upload profile photo → Supabase Storage
  ↓ Change password → re-auth flow
  ↓ Save → Server Action: updateProfile()
```

---

## Flow 5: Support Ticket

```
[/dashboard/support]
  ↓ "Open New Ticket" button
  ↓ Fill: subject, message, optional file attachment
  ↓ Submit → Server Action: createTicket()
  ↓ Ticket created with status: OPEN
  ↓ Admin receives notification
[Ticket Thread View]
  ↓ Customer + Admin exchange messages
  ↓ Customer gets notification on admin reply
  ↓ Customer can close ticket when satisfied
```

---

## Flow 6: Wishlist

```
[Service Detail / Services Listing]
  ↓ Clicks ♥ icon
  ↓ Server Action: toggleWishlist()
  ↓ Added/removed from wishlist
[/dashboard/wishlist]
  ↓ Lists all saved services
  ↓ "Order Now" from wishlist
```

---

## Flow 7: Reviews

```
[/dashboard/orders/[orderId]]
  ↓ Status = COMPLETED → "Leave a Review" appears
  ↓ Clicks → Review modal
  ↓ Selects star rating (1–5)
  ↓ Types optional comment
  ↓ Submits → Server Action: createReview()
  ↓ Review appears on Service Detail page (if isVisible)
```

---

## Dashboard Navigation (Customer)

```
/dashboard                → Overview (recent orders, stats)
/dashboard/orders         → All orders list
/dashboard/orders/[id]    → Order detail & tracking
/dashboard/profile        → Edit profile
/dashboard/wishlist       → Saved services
/dashboard/support        → Support tickets
/dashboard/notifications  → All notifications
/dashboard/invoices       → Order invoices (PDF download)
```

---

## Notification Triggers (Customer receives)

| Trigger | Message |
|---------|---------|
| Order placed | "Your order #001 has been received." |
| Order confirmed | "Your order #001 has been confirmed." |
| Order processing | "We're now working on your order #001." |
| Waiting for client | "Action needed on order #001." |
| Order completed | "Your order #001 is complete! Download files." |
| Order cancelled | "Order #001 has been cancelled." |
| Support reply | "Admin replied to your ticket." |
| Announcement | System-wide announcement |
