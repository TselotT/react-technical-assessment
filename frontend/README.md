# Marketplace Application

A full-stack React marketplace application with user authentication, product browsing, shopping cart, checkout, and order management capabilities.

## 🚀 Features

### Authentication & User Management
- **JWT-based Authentication**: Secure login and session management
- **Guest User Support**: Browse products and add to cart without authentication
- **Cart Merging**: Automatic cart merge when guest users log in
- **User Profile**: View and edit personal information and address

### Product Catalog
- **Product Browsing**: Paginated product listing (20 items per page)
- **Search Functionality**: Real-time search by product name or description
- **Category Filtering**: Filter products by category
- **Product Details**: Comprehensive product information pages
- **Stock Management**: Real-time stock availability and validation
- **Out of Stock Indicators**: Clear visual indicators for unavailable products

### Shopping Cart
- **Add to Cart**: Add products with quantity selection
- **Cart Management**: View, update, and remove items
- **Quantity Controls**: Increase/decrease item quantities
- **Price Calculation**: Clear display of unit price, quantity, and total
- **Stock Validation**: Prevent adding out-of-stock items
- **Cart Persistence**: Cart saved for both guests and authenticated users

### Checkout Process
- **Multi-Step Checkout**: Cart → Checkout → Processing → Confirmation
- **Shipping Information**: Pre-filled form with user profile data
- **Shipping Methods**: Multiple options (Standard, Express, Overnight)
- **Payment Methods**: Support for Credit/Debit Card and PayPal (dummy simulation)
- **Order Processing**: Animated progress indicator during order creation
- **Order Confirmation**: Detailed order confirmation page

### Order Management
- **Order History**: Complete order history with status badges
- **Order Details**: View detailed information for each order
- **Order Status**: Visual status indicators (Pending, Processing, Shipped, Delivered, Cancelled)
- **Order Actions**: Cancel orders, write reviews for delivered items

### Product Reviews
- **View Reviews**: Display all reviews for a product
- **Write Reviews**: Submit new product reviews with star ratings
- **Edit Reviews**: Update existing reviews
- **Delete Reviews**: Remove own reviews
- **Verified Purchase Badge**: Indicate verified purchases

## 🛠️ Tech Stack

### Frontend
- **React 19**: Modern React with hooks
- **React Router DOM**: Client-side routing
- **Vite**: Fast build tool and dev server
- **Tailwind CSS v4**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Radix UI**: Accessible component primitives
- **Axios**: HTTP client with interceptors
- **Lucide React**: Icon library
- **Context API**: Global state management

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **CORS**: Cross-origin resource sharing

## 📋 Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher (comes with Node.js)

## 🔧 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd react-technical-assessment
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## ⚙️ Environment Setup

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
JWT_SECRET=your-secret-key-here
PORT=3000
```

**Note**: For development, a fallback JWT_SECRET is provided, but it's recommended to set your own in production.

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory (or copy from `.env.example`):

```env
# API Configuration
VITE_API_URL=http://localhost:3000/api

# Environment
VITE_ENV=development
```

**Note**: In Vite, environment variables must be prefixed with `VITE_` to be exposed to client-side code.

## 🚀 Running the Application

### Start the Backend Server

```bash
cd backend
npm start
```

The backend server will run on `http://localhost:3000`

### Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend application will run on `http://localhost:5173` (or the next available port)

### Build for Production

```bash
cd frontend
npm run build
```

The production build will be in the `frontend/dist` directory.

## 📁 Project Structure

```
react-technical-assessment/
├── backend/
│   ├── config/
│   │   └── database.js          # Mock database
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── cartController.js     # Cart operations
│   │   ├── orderController.js    # Order management
│   │   ├── productController.js  # Product operations
│   │   └── reviewController.js   # Review management
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── cartRoutes.js         # Cart endpoints
│   │   ├── orderRoutes.js        # Order endpoints
│   │   ├── productRoutes.js      # Product endpoints
│   │   └── reviewRoutes.js       # Review endpoints
│   ├── server.js                 # Express server setup
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/               # Reusable UI components
│   │   │   ├── Cart.jsx          # Shopping cart component
│   │   │   ├── Navbar.jsx        # Navigation bar
│   │   │   ├── ProductCard.jsx   # Product card component
│   │   │   └── ProtectedRoute.jsx # Route protection
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Authentication state
│   │   │   └── CartContext.jsx   # Shopping cart state
│   │   ├── pages/
│   │   │   ├── Checkout.jsx      # Checkout page
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Orders.jsx        # Order history page
│   │   │   ├── OrderProcessing.jsx # Order processing page
│   │   │   ├── ProductDetail.jsx # Product detail page
│   │   │   ├── Products.jsx      # Product listing page
│   │   │   ├── Profile.jsx       # User profull file page
│   │   │   └── ThankYou.jsx      # Order confirmation page
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── lib/
│   │   │   └── utils.js          # Utility functions
│   │   ├── App.jsx               # Main app component
│   │   └── main.jsx              # App entry point
│   ├── .env.example              # Environment variables template
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Products
- `GET /api/products` - Get products (with pagination, search, filter)
- `GET /api/products/:id` - Get product by ID
- `GET /api/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:productId` - Update cart item quantity
- `DELETE /api/cart/:productId` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/cancel` - Cancel order

### Reviews
- `GET /api/reviews?productId=:id` - Get reviews for a product
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## 🎨 UI Components

The application uses **shadcn/ui** components built on **Radix UI** primitives:

- Button, Card, Input, Label
- Select, RadioGroup, Tabs
- Dialog, AlertDialog
- Badge, Avatar, Separator
- Pagination, DropdownMenu

All components are styled with **Tailwind CSS v4** and follow modern design principles.

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Protected Routes**: Route-level authentication checks
- **Input Validation**: Client and server-side validation
- **Password Hashing**: bcryptjs for secure password storage
- **CORS Configuration**: Proper cross-origin resource sharing setup

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Mobile Devices**: Touch-friendly interface with collapsible navigation
- **Tablets**: Adaptive layouts for medium screens
- **Desktop**: Full-featured desktop experience

## 🧪 Testing

Currently, the application uses mock data for development. To test the application:

1. Start the backend server
2. Start the frontend development server
3. Navigate to `http://localhost:5173`
4. Use the login credentials from the mock database

## 🚧 Development Notes

- The backend uses an in-memory mock database (not persistent)
- All data is reset when the server restarts
- JWT tokens are stored in localStorage
- Guest cart data is stored in localStorage
- Cart merging happens automatically on login

## 📝 Available Scripts

### Backend
- `npm start` - Start the backend server
- `npm run dev` - Start the backend server (same as start)

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👤 Author

Marketplace Application - React Technical Assessment

## 🙏 Acknowledgments

- **shadcn/ui** for the excellent component library
- **Radix UI** for accessible primitives
- **Tailwind CSS** for the utility-first CSS framework
- **Vite** for the fast build tool

---

**Note**: This is a technical assessment project. For production use, consider:
- Implementing a real database (PostgreSQL, MongoDB, etc.)
- Adding proper error logging and monitoring
- Implementing rate limiting
- Adding comprehensive test coverage
- Setting up CI/CD pipelines
- Implementing proper security measures (HTTPS, CSP, etc.)

