# Brew & Bite backend (Guest checkout + order submission)

Requires Node 20+ and PostgreSQL.

    cd backend && npm install
    cp .env.example .env        # set DATABASE_URL
    npm run migrate             # creates orders + order_items
    npm run dev                 # API on :4000
    TEST_DATABASE_URL=postgres://user@localhost:5432/brew_test npm test

Endpoints
- POST /api/orders  guest checkout (no auth). Body: fulfillmentType ('table'|'delivery'), customer{name,phone}, tableNumber, deliveryAddress, note, items[{menuItemId,name,quantity,unitPrice,selectedOptions}]. Totals are recomputed server-side. 201 returns the order; 400 returns {fields}.
- GET /api/orders/:ref  fetch an order by its 6-digit reference.

Frontend: set VITE_API_URL (see root .env.example).
