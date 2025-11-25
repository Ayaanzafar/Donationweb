# FoodShare Platform - User Manual

**Version**: 1.0.0  
**Date**: November 2025  
**Platform**: Web Application

---

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [User Roles](#user-roles)
4. [Donor Guide](#donor-guide)
5. [Charity Guide](#charity-guide)
6. [Recipient Guide](#recipient-guide)
7. [Driver Guide](#driver-guide)
8. [Admin Guide](#admin-guide)
9. [Troubleshooting](#troubleshooting)
10. [FAQ](#faq)

---

## 1. Introduction

### 1.1 What is FoodShare?

FoodShare is a community-driven platform that connects food donors, charities, recipients, and delivery drivers to reduce food waste and help those in need. The platform facilitates the entire donation lifecycle from listing to delivery.

### 1.2 Key Features

- **Donation Management**: Create, edit, pause, and delete donation listings
- **Request System**: Request donations and track their status
- **Delivery Tracking**: Real-time delivery status updates
- **Role-Based Access**: Tailored dashboards for each user type
- **Real-Time Notifications**: Instant updates on requests and deliveries
- **Impact Tracking**: View statistics and impact metrics

### 1.3 System Requirements

- **Browser**: Chrome, Firefox, Safari, or Edge (latest versions)
- **Internet Connection**: Required for all operations
- **JavaScript**: Must be enabled
- **Screen Resolution**: Minimum 1024x768 (responsive design)

---

## 2. Getting Started

### 2.1 Accessing the Platform

1. Open your web browser
2. Navigate to: `http://localhost:5173` (or your deployment URL)
3. You'll see the FoodShare landing page

### 2.2 Creating an Account

1. Click **"Sign Up"** on the landing page
2. Fill in the registration form:
   - **Email**: Your email address
   - **Password**: Choose a strong password
   - **Name**: Your full name
   - **Role**: Select your role (Donor, Charity, Recipient, Driver, or Admin)
   - **Phone** (optional): Your contact number
   - **Organization Name** (if Charity): Your organization's name
3. Click **"Create Account"**
4. You'll be automatically logged in

### 2.3 Logging In

1. Click **"Login"** on the landing page
2. Enter your **Email** and **Password**
3. Click **"Sign In"**
4. You'll be redirected to your role-specific dashboard

### 2.4 Test Accounts

For testing purposes, you can use these pre-configured accounts:

| Role | Email | Password |
|------|-------|----------|
| Donor | donor@example.com | password123 |
| Charity | charity@example.com | password123 |
| Recipient | recipient@example.com | password123 |
| Driver | driver@example.com | password123 |
| Admin | admin@example.com | password123 |

---

## 3. User Roles

### 3.1 Donor

**Purpose**: Individuals or organizations who want to donate food

**Capabilities**:
- Create donation listings
- Edit and manage listings
- Pause/resume listings
- Delete listings
- View incoming requests
- Approve or reject requests
- View donation history

### 3.2 Charity

**Purpose**: Organizations that act as both recipients and redistributors

**Capabilities**:
- Browse available donations
- Request donations
- Confirm receipt of donations
- Create redistribution listings
- View impact statistics
- All donor capabilities

### 3.3 Recipient

**Purpose**: Individuals or families in need of food assistance

**Capabilities**:
- Browse available donations
- Search and filter donations
- Request donations
- Track delivery status
- Confirm receipt of donations

### 3.4 Driver

**Purpose**: Delivery personnel who transport donations

**Capabilities**:
- View assigned delivery tasks
- Update delivery status (Picked Up, On the Way, Delivered)
- View delivery history
- Track delivery locations

### 3.5 Admin

**Purpose**: Platform administrators

**Capabilities**:
- View all users
- Manage user roles
- View all reports and complaints
- View system statistics
- Assign deliveries to drivers
- Resolve complaints

---

## 4. Donor Guide

### 4.1 Accessing Donor Dashboard

1. Login as a donor
2. You'll be automatically redirected to the Donor Panel
3. The dashboard shows:
   - Create listing form
   - Incoming requests
   - Your listings
   - Completed donations history

### 4.2 Creating a Donation Listing

**Step-by-Step**:

1. **Fill in the form** at the top of the Donor Panel:
   - **Title**: Name your donation (e.g., "Fresh Vegetables")
   - **Description**: Describe what you're donating
   - **Quantity**: Enter the amount
   - **Unit**: Select unit (meals, kg, boxes, etc.)
   - **Pickup Location**: Where donors can pick up

2. **Click "Publish listing"**

3. **Success**: Your listing appears in the "Listings" section

**Example**:
```
Title: Fresh Vegetables
Description: Assorted fresh vegetables from local farm
Quantity: 50
Unit: kg
Location: 123 Main Street, City
```

### 4.3 Editing a Listing

1. Find your listing in the "Listings" section
2. Click the **"Edit"** button
3. The form at the top will populate with your listing data
4. Make your changes
5. Click **"Update listing"**
6. Or click **"Cancel"** to discard changes

### 4.4 Pausing/Resuming a Listing

1. Find your listing
2. Click **"Pause"** to temporarily hide it
3. Click **"Resume"** to make it active again
4. Paused listings won't appear in browse results

### 4.5 Deleting a Listing

1. Find your listing
2. Click **"Delete"** button
3. Confirm the deletion
4. The listing will be permanently removed

### 4.6 Managing Incoming Requests

**Viewing Requests**:
- All requests for your listings appear in "Incoming requests" section
- Each request shows the requester's message and status

**Approving a Request**:
1. Find the request in "Incoming requests"
2. Click **"Approve"**
3. A delivery task will be automatically created
4. The requester will be notified

**Rejecting a Request**:
1. Find the request
2. Click **"Reject"**
3. Optionally add a reason
4. The requester will be notified

### 4.7 Viewing Donation History

- Scroll to "Completed donations" section
- View all your completed donations
- See request IDs and completion status

---

## 5. Charity Guide

### 5.1 Accessing Charity Dashboard

1. Login as a charity
2. You'll see the Charity Operations panel
3. The dashboard includes:
   - Browse available donations
   - Impact summary
   - Create redistribution listing
   - My redistribution listings
   - Requests & confirmations

### 5.2 Browsing Available Donations

1. View the "Browse available donations" section
2. See all active listings from donors
3. Each listing shows:
   - Title
   - Location
   - Request button

### 5.3 Requesting a Donation

1. Find a donation in "Browse available donations"
2. Click **"Request"** button
3. Optionally add a message
4. Your request will be sent to the donor
5. Track status in "Requests & confirmations"

### 5.4 Confirming Receipt

1. When a request is approved and delivered
2. Go to "Requests & confirmations"
3. Find the completed request
4. Click **"Confirm received"**
5. The status updates to "completed"

### 5.5 Creating Redistribution Listing (UC-14)

**Purpose**: Redistribute received donations to the community

**Steps**:

1. Scroll to "Create redistribution listing" section
2. Fill in the form:
   - **Title**: Name the redistribution (e.g., "Community Food Distribution")
   - **Description**: Describe what you're redistributing
   - **Quantity**: Amount available
   - **Unit**: Unit of measurement
   - **Pickup Location**: Where recipients can collect

3. Click **"Create listing"**

4. **Success**: Your listing appears in "My redistribution listings"

**Example**:
```
Title: Community Food Distribution
Description: Fresh produce received from donor, redistributing to families in need
Quantity: 30
Unit: meals
Location: Community Center, 456 Oak Avenue
```

### 5.6 Viewing Impact Summary

The impact summary shows:
- **Total requests**: Number of requests you've made
- **Confirmed deliveries**: Successfully received donations
- **Redistribution listings**: Active listings you've created

---

## 6. Recipient Guide

### 6.1 Accessing Recipient Dashboard

1. Login as a recipient
2. You'll see the Recipient Panel
3. Features include:
   - Browse donations
   - Search and filter
   - My requests
   - Track deliveries

### 6.2 Browsing Donations

1. View the "Browse available donations" section
2. See all active listings
3. Each listing shows:
   - Title and description
   - Quantity and unit
   - Location
   - Status
   - Request button

### 6.3 Searching Donations

1. Use the search bar (if available)
2. Enter keywords (e.g., "vegetables", "bread")
3. Results filter automatically
4. Clear search to see all listings

### 6.4 Filtering Donations

**By Location**:
- Enter location in search/filter
- See donations near you

**By Status**:
- Filter by active/paused listings
- See only available donations

### 6.5 Requesting a Donation

1. Find a donation you want
2. Click **"Request"** button
3. Optionally add a message explaining your need
4. Click **"Submit Request"**
5. Your request appears in "My requests"

### 6.6 Tracking Delivery Status

1. Go to "My requests" section
2. View status of each request:
   - **Requested**: Waiting for donor approval
   - **Approved**: Donor approved, delivery scheduled
   - **Rejected**: Donor declined
   - **Completed**: Successfully received

3. Real-time updates appear automatically

### 6.7 Confirming Receipt

1. When delivery is completed
2. Find the request in "My requests"
3. Click **"Confirm received"**
4. Upload photo if required (future feature)
5. Status updates to "completed"

---

## 7. Driver Guide

### 7.1 Accessing Driver Dashboard

1. Login as a driver
2. You'll see the Driver Panel
3. Features include:
   - Assigned deliveries
   - Update delivery status
   - Delivery history

### 7.2 Viewing Assigned Deliveries

1. Check "Assigned deliveries" section
2. See all deliveries assigned to you
3. Each delivery shows:
   - Pickup location
   - Drop-off location
   - Current status
   - Request details

### 7.3 Updating Delivery Status

**Status Flow**:
1. **Assigned** → Delivery assigned to you
2. **Picked Up** → You've collected the donation
3. **On the Way** → En route to recipient
4. **Delivered** → Successfully delivered

**To Update Status**:

1. Find the delivery in "Assigned deliveries"
2. Click the appropriate status button:
   - **"Mark as Picked Up"**
   - **"Mark as On the Way"**
   - **"Mark as Delivered"**

3. Status updates in real-time
4. Recipient receives notification

### 7.4 Viewing Delivery History

1. Scroll to "Delivery history" section
2. See all completed deliveries
3. View:
   - Delivery dates
   - Locations
   - Recipients
   - Total deliveries count

---

## 8. Admin Guide

### 8.1 Accessing Admin Dashboard

1. Login as admin
2. You'll see the Admin Panel
3. Features include:
   - User management
   - Reports & complaints
   - System statistics
   - Analytics

### 8.2 Viewing All Users

1. Go to "Users" section
2. See list of all registered users
3. View:
   - Email
   - Name
   - Role
   - Verification status
   - Registration date

### 8.3 Managing Users

**Update User Role**:
1. Find the user
2. Click **"Edit"** or **"Update Role"**
3. Select new role
4. Save changes

**Verify Users**:
1. Find unverified user
2. Click **"Verify"**
3. User status updates

### 8.4 Viewing Reports & Complaints

1. Go to "Reports" section
2. See all submitted reports
3. Each report shows:
   - Reporter
   - Category (bug, complaint, suggestion)
   - Subject
   - Message
   - Status (open, in progress, resolved)

### 8.5 Resolving Complaints

1. Find the complaint
2. Click **"View Details"**
3. Review the issue
4. Update status:
   - **In Progress**: Working on it
   - **Resolved**: Issue fixed
   - **Closed**: No action needed
5. Add resolution notes
6. Assign to team member if needed

### 8.6 Viewing System Statistics

1. Go to "Statistics" section
2. View key metrics:
   - Total users
   - Users by role
   - Total donations
   - Active donations
   - Completed requests
   - Pending requests
   - Total deliveries
   - Completed deliveries

### 8.7 Viewing Analytics

1. Go to "Analytics" section
2. Select time period (7 days, 30 days, 90 days)
3. View:
   - Donations over time
   - Requests over time
   - Trends and patterns

### 8.8 Assigning Deliveries to Drivers

1. Go to "Deliveries" section
2. Find pending delivery
3. Click **"Assign Driver"**
4. Select driver from list
5. Driver receives notification

---

## 9. Troubleshooting

### 9.1 Login Issues

**Problem**: Cannot login
- **Solution**: 
  - Verify email and password are correct
  - Check if account exists
  - Try password reset
  - Clear browser cache

**Problem**: "Invalid credentials" error
- **Solution**:
  - Double-check email spelling
  - Ensure password is correct
  - Try resetting password

### 9.2 Listing Issues

**Problem**: Cannot create listing
- **Solution**:
  - Ensure all required fields are filled
  - Check internet connection
  - Verify you're logged in
  - Try refreshing the page

**Problem**: Listing not appearing
- **Solution**:
  - Check if listing is paused
  - Verify status is "active"
  - Refresh the page
  - Check browser console for errors

### 9.3 Request Issues

**Problem**: Cannot request donation
- **Solution**:
  - Ensure listing is active
  - Check if you're logged in as recipient/charity
  - Verify listing hasn't expired
  - Try again after refreshing

**Problem**: Request not showing
- **Solution**:
  - Check "My requests" section
  - Verify request was submitted
  - Refresh the page
  - Check notification center

### 9.4 Delivery Issues

**Problem**: Cannot update delivery status
- **Solution**:
  - Ensure you're logged in as driver
  - Verify delivery is assigned to you
  - Check internet connection
  - Try refreshing

### 9.5 Notification Issues

**Problem**: Not receiving notifications
- **Solution**:
  - Check notification center
  - Verify browser allows notifications
  - Check internet connection
  - Refresh the page

### 9.6 General Issues

**Problem**: Page not loading
- **Solution**:
  - Check internet connection
  - Clear browser cache
  - Try different browser
  - Check if server is running

**Problem**: Error messages
- **Solution**:
  - Read error message carefully
  - Check browser console (F12)
  - Verify all required fields
  - Try again after a moment

---

## 10. FAQ

### 10.1 General Questions

**Q: Is FoodShare free to use?**  
A: Yes, FoodShare is completely free for all users.

**Q: What types of food can I donate?**  
A: You can donate any type of food that is safe for consumption and within expiration dates.

**Q: How do I know if my donation was received?**  
A: You'll receive a notification when the recipient confirms receipt.

**Q: Can I cancel a request?**  
A: Contact the donor directly or use the platform's messaging feature (if available).

### 10.2 Account Questions

**Q: Can I change my role?**  
A: Contact an administrator to change your role, or create a new account with the desired role.

**Q: How do I update my profile?**  
A: Profile editing features are available in your dashboard settings (if implemented).

**Q: What if I forget my password?**  
A: Use the "Forgot Password" link on the login page to reset it.

### 10.3 Donation Questions

**Q: How long do listings stay active?**  
A: Listings expire after the date you set (default is 24 hours). You can extend or pause them anytime.

**Q: Can I edit a listing after creating it?**  
A: Yes, click the "Edit" button on your listing to make changes.

**Q: What happens if no one requests my donation?**  
A: Your listing will expire automatically. You can create a new listing anytime.

### 10.4 Delivery Questions

**Q: How are deliveries assigned?**  
A: Administrators assign deliveries to available drivers.

**Q: Can I track my delivery in real-time?**  
A: Yes, recipients can see delivery status updates in real-time.

**Q: What if a delivery is delayed?**  
A: The driver can update the status, and you'll receive notifications.

### 10.5 Technical Questions

**Q: Which browsers are supported?**  
A: Chrome, Firefox, Safari, and Edge (latest versions).

**Q: Do I need to install anything?**  
A: No, FoodShare is a web application. Just use your browser.

**Q: Is my data secure?**  
A: Yes, we use industry-standard security practices including encryption and secure authentication.

---

## Appendix A: Keyboard Shortcuts

- **Ctrl/Cmd + R**: Refresh page
- **Ctrl/Cmd + F**: Search on page
- **Esc**: Close modals/dialogs
- **Tab**: Navigate between form fields
- **Enter**: Submit forms

## Appendix B: Contact Information

For support or questions:
- **Email**: support@foodshare.com (example)
- **Help Center**: Check documentation
- **Report Issues**: Use the report feature in Admin panel

## Appendix C: Glossary

- **Listing**: A donation offer posted by a donor
- **Request**: A request made by a recipient/charity for a donation
- **Delivery**: The process of transporting a donation
- **Redistribution**: When a charity receives and redistributes donations
- **Impact**: Statistics showing the platform's effectiveness

---

## Document Information

**Version**: 1.0.0  
**Last Updated**: November 2025  
**Author**: FoodShare Development Team  
**Platform**: FoodShare Web Application

---

**End of User Manual**

